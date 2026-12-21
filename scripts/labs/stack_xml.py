"""Moodle XML for a STACK 4.15 question with one board and a typed answer."""

from urllib.parse import urlsplit
from xml.sax.saxutils import escape


def _cdata(text):
    return "<![CDATA[" + text.replace("]]>", "]]]]><![CDATA[>") + "]]>"


def _qtest(index, description, value, score, penalty, note):
    # STACK normally evaluates a test expression before filling the input.
    # RAW keeps the learner's syntax, including mistakes, for validation.
    raw = str(value).removeprefix("RAW:")
    return f"""    <qtest>
      <testcase>{index}</testcase>
      <description>{description}</description>
      <testinput><name>ans1</name><value>RAW:{escape(raw)}</value></testinput>
      <expected>
        <name>prt1</name>
        <expectedscore>{score}</expectedscore>
        <expectedpenalty>{penalty}</expectedpenalty>
        <expectedanswernote>{note}</expectedanswernote>
      </expected>
    </qtest>"""


def question(slug, name, prompt, variables, answer, feedback, hint, review, code,
             right, wrong, equivalent, override=None):
    """Return a quiz. The prompt and feedback are HTML or CASText.

    The variables define the teacher expression (usually ta). Test answers
    are literal learner responses. Only Moodle STACK accepts overridejs.
    """
    asset = ""
    if override is not None:
        url = urlsplit(override)
        if url.scheme not in ("https", "http") or not url.hostname or any(
            c in override for c in '"<>\r\n'
        ):
            raise ValueError("overridejs requires an absolute HTTP or HTTPS URL")
        asset = f' overridejs="{override}"'
    body = f"""{prompt}
[[jsxgraph width="100%" height="440px" input-ref-ans1="ans1Ref"{asset}]]
{code.strip()}
[[/jsxgraph]]
<p>Enter your answer here or use the graph.</p>
<div>Answer [[input:ans1]] [[validation:ans1]]</div>"""
    cases = [
        ("Correct integer", right, 1, 0, "prt1-1-T"),
        ("Incorrect integer", wrong, 0, 0.1, "prt1-1-F"),
        ("Equivalent expression", equivalent, 1, 0, "prt1-1-T"),
        ("Incomplete expression", "1+", "", "", "NULL"),
    ]
    tests = "\n".join(_qtest(i, *case) for i, case in enumerate(cases, 1))
    teacher = escape(str(answer))
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<quiz>
  <question type="stack">
    <name><text>{escape(name)}</text></name>
    <questiontext format="html"><text>{_cdata(body)}</text></questiontext>
    <generalfeedback format="html"><text>{_cdata(review)}</text></generalfeedback>
    <defaultgrade>1</defaultgrade>
    <penalty>0.1</penalty>
    <hidden>0</hidden>
    <idnumber>{escape(slug)}</idnumber>
    <stackversion><text>2026111800</text></stackversion>
    <questionvariables><text>{_cdata(variables)}</text></questionvariables>
    <specificfeedback format="html"><text>[[feedback:prt1]]</text></specificfeedback>
    <questionnote format="html"><text>{escape(name)}. Exact answer {{#{teacher}#}}.</text></questionnote>
    <questiondescription format="html"><text/></questiondescription>
    <questionsimplify>1</questionsimplify>
    <assumepositive>0</assumepositive>
    <assumereal>0</assumereal>
    <prtcorrect format="html"><text/></prtcorrect>
    <prtpartiallycorrect format="html"><text/></prtpartiallycorrect>
    <prtincorrect format="html"><text/></prtincorrect>
    <decimals>.</decimals>
    <scientificnotation>*10</scientificnotation>
    <multiplicationsign>dot</multiplicationsign>
    <sqrtsign>1</sqrtsign>
    <complexno>i</complexno>
    <inversetrig>cos-1</inversetrig>
    <logicsymbol>lang</logicsymbol>
    <matrixparens>[</matrixparens>
    <isbroken>0</isbroken>
    <prescribedmetadata/>
    <metadata>{{"language":["en"],"isPartOf":"CTM demo","license":"cc-4.0"}}</metadata>
    <variantsselectionseed/>
    <input>
      <name>ans1</name>
      <type>algebraic</type>
      <tans>{teacher}</tans>
      <boxsize>12</boxsize>
      <strictsyntax>1</strictsyntax>
      <insertstars>0</insertstars>
      <syntaxhint/>
      <syntaxattribute>0</syntaxattribute>
      <forbidwords/>
      <allowwords/>
      <forbidfloat>0</forbidfloat>
      <requirelowestterms>0</requirelowestterms>
      <checkanswertype>1</checkanswertype>
      <mustverify>0</mustverify>
      <showvalidation>1</showvalidation>
      <options/>
    </input>
    <prt>
      <name>prt1</name>
      <value>1</value>
      <autosimplify>1</autosimplify>
      <feedbackstyle>1</feedbackstyle>
      <feedbackvariables><text/></feedbackvariables>
      <node>
        <name>0</name>
        <description/>
        <answertest>AlgEquiv</answertest>
        <sans>ans1</sans>
        <tans>{teacher}</tans>
        <testoptions/>
        <quiet>0</quiet>
        <truescoremode>=</truescoremode>
        <truescore>1</truescore>
        <truepenalty/>
        <truenextnode>-1</truenextnode>
        <trueanswernote>prt1-1-T</trueanswernote>
        <truefeedback format="html"><text>{_cdata(feedback)}</text></truefeedback>
        <falsescoremode>=</falsescoremode>
        <falsescore>0</falsescore>
        <falsepenalty/>
        <falsenextnode>-1</falsenextnode>
        <falseanswernote>prt1-1-F</falseanswernote>
        <falsefeedback format="html"><text>{_cdata(hint)}</text></falsefeedback>
      </node>
    </prt>
{tests}
  </question>
</quiz>
"""
