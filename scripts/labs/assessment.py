"""User journeys on the rendered, locally served Quarto labs. No student data leaves the page."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright, expect


class Assets(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def swipe(page):
    target = page.locator('[data-map]')
    target.evaluate('el => el.scrollIntoView({block: "center", behavior: "instant"})')
    box = target.bounding_box()
    x, y = box['x'] + box['width'] / 4, box['y'] + box['height'] / 2
    device = page.context.new_cdp_session(page)
    start = page.evaluate('scrollY')
    for name, delta in [('touchStart', 0), ('touchMove', 25), ('touchMove', 70), ('touchMove', 130)]:
        device.send('Input.dispatchTouchEvent', dict(type=name, touchPoints=[dict(id=1, x=x, y=y-delta)]))
    device.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
    page.wait_for_function('before => scrollY > before', arg=start)


def flood(page, base):
    page.goto(base + 'lab-flood.html')
    page.locator('.lab-measure').tap()
    page.locator('.lab-explain').tap()
    page.locator('.lab-practise').tap()
    clock = page.locator('.lab-clock input[type=number]')
    clock.fill('0.99')
    expect(page.locator('.lab-clock input[type=range]')).to_have_value('0.99')
    question = page.locator('#practice form').first
    value = question.locator('input')
    check = question.get_by_role('button', name='Check', exact=True)
    check.click()
    expect(question.locator('[role=status]')).to_contain_text('Enter an answer')
    value.fill('(1,)')
    check.click()
    expect(question.locator('[role=status]')).to_contain_text('two coordinates')
    expect(question.locator('.lab-first')).to_be_empty()
    expect(page.locator('#practice form').nth(1)).to_be_hidden()
    value.fill('0, 0')
    check.click()
    expect(question).to_have_attribute('data-result', 'correct')
    swipe(page)
    expect(value).to_have_value('0, 0')
    expect(question).to_have_attribute('data-result', 'correct')
    # Make a new mark through the SVG using its current transform at phone size.
    target = page.locator('[data-map]')
    target.evaluate('el => el.scrollIntoView({block:"center",behavior:"instant"})')
    box = target.bounding_box()
    target.tap(position={'x': box['width'] * 5/6, 'y': box['height']/2})
    expect(question.locator('[role=status]')).to_be_empty()
    expect(page.locator('#practice .lab-tally')).to_contain_text('0 /')
    check.click()
    expect(question.locator('[role=status]')).to_contain_text('bottom of a lake')
    question.get_by_role('button', name='Clear').click()
    expect(value).to_have_value('')
    value.fill('0.08, 0')
    check.click()
    expect(question).to_have_attribute('data-result', 'correct')
    height = page.locator('#practice form').nth(1)
    expect(height.locator('input')).to_have_value('')
    height.locator('input').fill('0.99')
    height.locator('[type=submit]').click()
    expect(height).to_have_attribute('data-result', 'wrong')
    expect(page.locator('#practice form').nth(2)).to_be_hidden()
    height.locator('input').fill('1')
    height.locator('[type=submit]').click()
    expect(height).to_have_attribute('data-result', 'correct')
    expect(height.locator('.lab-first')).to_contain_text('0.99')
    page.get_by_role('button', name='Reset experiment').click()
    expect(value).to_have_value('')
    expect(question.locator('[role=status]')).to_be_empty()
    expect(height).to_have_attribute('data-result', 'correct')


def checks(page, base):
    page.goto(base + 'labs.html')
    cards = page.locator('.lab-tile')
    expect(cards).to_have_count(9)
    urls = cards.evaluate_all('cards => cards.map(c => c.href)')
    assert len(set(urls)) == 9
    for url in urls:
        page.goto(url)
        expect(page.locator('h1')).to_have_count(1)
        expect(page.locator('#lab')).to_have_attribute('data-ready', 'true')
        expect(page.locator('.lab-quiz')).to_be_hidden()
        expect(page.locator('.lab-start')).to_be_visible()
        expect(page.locator('.lab-predict')).to_be_hidden()
        expect(page.locator('.lab-route')).to_be_hidden()
        page.locator('.lab-guess summary').click()
        page.locator('.lab-predict .choice').first.press('Enter')
        expect(page.locator('.lab-route')).to_be_focused()
        page.locator('.lab-brief summary').click()
        expect(page.locator('.lab-given')).to_be_visible()
        expect(page.locator('.lab-find')).to_be_visible()
        expect(page.locator('.lab-fallback')).to_be_hidden()
        expect(page.locator('.lab-read')).to_be_visible()
        expect(page.locator('.lab-maths')).to_be_hidden()
        expect(page.locator('.lab-quiz')).to_be_hidden()
        page.locator('.lab-brief summary').click()
        note = page.locator('.lab-observation textarea:visible')
        note.fill('I observed <b>two</b> signs')
        page.locator('.lab-next').click()
        expect(note).to_have_value('')
        page.locator('.lab-back').click()
        expect(note).to_have_value('I observed <b>two</b> signs')
        page.locator('.lab-reflection summary').click()
        expect(page.locator('.lab-choice')).to_contain_text('Your prediction')
        expect(page.locator('.lab-records')).to_contain_text('I observed <b>two</b> signs')
        expect(page.locator('.lab-records b')).to_have_count(0)
        expect(page.locator('.lab-reflection p').last).not_to_be_empty()
        page.locator('.lab-reflection summary').click()
        clock = page.locator('.lab-clock')
        slider = clock.locator('input[type=range]')
        precise = clock.locator('input[type=number]')
        expect(precise).to_be_visible()
        precise.fill('0.25')
        expect(slider).to_have_value('0.25')
        precise.fill('9999')
        precise.press('Tab')
        expect(precise).to_have_value('0.25')
        slider.press('Home')
        expect(precise).to_have_value('0')
        play = clock.locator('button').first
        step = clock.locator('button').nth(1)
        # A busy frame's RAF timestamp can predate the click that started playback.
        # Resuming from a boundary must never step backwards.
        times = clock.evaluate("""async el => {
            const b = el.querySelector('button'), slider = el.querySelector('input');
            slider.value = Number(slider.max)/2;
            slider.dispatchEvent(new Event('input'));
            const start = Number(slider.value), original = window.requestAnimationFrame;
            const stamp = performance.now() - 1;
            window.requestAnimationFrame = f => original(() => f(stamp));
            b.click();
            await new Promise(r => original(r));
            b.click();
            window.requestAnimationFrame = original;
            return [start, Number(slider.value)];
        }""")
        assert times[1] >= times[0], times
        slider.press('Home')
        step.click()
        value = float(slider.input_value())
        assert value > 0
        play.click()
        page.wait_for_function("x => +document.querySelector('.lab-clock input').value > x", arg=value)
        play.click()
        expect(play).to_have_text('Play')
        dt = float(slider.get_attribute('step'))
        before = float(slider.input_value())
        step.click()
        assert abs(float(slider.input_value()) - before - dt) < 1e-7
        current = precise.input_value()
        page.locator('.lab-replay').click()
        expect(page.locator('.lab-guess')).to_be_hidden()
        page.locator('.lab-stops button').last.click()
        page.locator('.lab-measure').click()
        expect(precise).to_have_value(current)
        expect(note).to_have_value('I observed <b>two</b> signs')
        page.locator('.lab-explain').click()
        expect(page.locator('.lab-maths li')).to_have_count(3)
        expect(page.locator('.lab-bridge')).to_be_visible()
        expect(page.locator('.lab-model summary')).to_be_visible()
        expect(page.locator('.lab-quiz')).to_be_hidden()
        page.locator('.lab-practise').click()
        expect(page.locator('#transfer')).to_be_hidden()
        # Test every published response field against the authored key. The
        # independent mathematical fixtures live in the model tests.
        key = page.evaluate("""async () => {
            const id = location.pathname.split('lab-').pop().slice(0,-5);
            const m = (await import('./labs/' + id + '.js')).default;
            return [m.practice, m.transfer].map(bank => bank.map(q => q.exampleAnswer ?? q.answer));
        }""")
        for group, bank in zip(('practice', 'transfer'), key):
            if group == 'transfer':
                page.locator('.lab-transfer').click()
            forms = page.locator('#' + group + ' form')
            expect(forms).to_have_count(len(bank))
            for i, answer in enumerate(bank):
                form = forms.nth(i)
                if i < len(bank)-1:
                    expect(forms.nth(i+1)).to_be_hidden()
                expect(form).to_be_visible()
                expect(form.locator('.lab-method')).not_to_be_empty()
                expect(form.locator('.lab-tag')).not_to_be_empty()
                load = form.locator('.lab-load')
                if load.count():
                    load.click()
                    expect(page.locator('.lab-task')).to_contain_text(form.locator('.lab-method').inner_text())
                    page.locator('.lab-return').click()
                    expect(form.locator('input').first).to_be_focused()
                radios = form.locator('input[type=radio]')
                if radios.count():
                    radios.nth(answer).check()
                else:
                    form.locator('input').fill(str(answer))
                form.locator('[type=submit]').click()
                expect(form).to_have_attribute('data-result', 'correct')
                expect(form.locator('[role=status]')).to_contain_text('Correct.')
            expect(page.locator('#'+group+' .lab-tally')).to_have_text(f'{len(bank)} / {len(bank)} correct')
        first = page.locator('#transfer form').first
        recorded = first.locator('.lab-first').inner_text()
        assert recorded
        if first.locator('input[type=radio]').count():
            first.locator('input').nth((key[1][0]+1) % first.locator('input').count()).check()
        else:
            first.locator('input').fill('9999')
        expect(first.locator('[role=status]')).to_be_empty()
        first.locator('[type=submit]').click()
        expect(first).to_have_attribute('data-result','wrong')
        expect(first.locator('.lab-first')).to_have_text(recorded)
        page.get_by_role('button',name='New attempt').click()
        expect(page.locator('.lab-quiz')).to_be_empty()
        page.locator('.lab-measure').click()
        page.locator('.lab-explain').click()
        page.locator('.lab-practise').click()
        expect(page.locator('.lab-first').first).to_be_empty()
        expect(note).to_have_value('')
        page.locator('#practice form').first.get_by_role('button',name='Show solution').click()
        expect(page.locator('#practice form').nth(1)).to_be_visible()
        expect(page.locator('#practice .lab-progress')).to_contain_text('1 with help')
        page.locator('.lab-transfer').click()
        expect(page.locator('#transfer form').nth(1)).to_be_hidden()
        first.get_by_role('button',name='Show solution').click()
        expect(first.locator('.lab-solution')).not_to_be_empty()
        expect(page.locator('#transfer form').nth(1)).to_be_visible()
        assert page.evaluate('location.href') == url
        print('Verified attempts',url,flush=True)


def main(root):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Assets,directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/'
        errors = []
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=[
                '--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            for run, width in [(flood,360),(checks,1160)]:
                page = browser.new_page(viewport=dict(width=width,height=820),has_touch=width==360,
                                        is_mobile=width==360, reduced_motion='reduce')
                page.on('pageerror', lambda exc: errors.append(str(exc)))
                page.on('response',lambda resp: errors.append(resp.url) if resp.status >= 400 else None)
                page.route('**/*',lambda r: r.continue_() if r.request.url.startswith(base) else
                           (errors.append(r.request.url), r.abort()))
                page.set_default_timeout(8000)
                run(page,base)
                page.close()
            plain = browser.new_page(java_script_enabled=False)
            plain.goto(base + 'lab-pendulums.html')
            expect(plain.locator('.lab-fallback')).to_be_visible()
            expect(plain.locator('.lab-work')).to_be_hidden()
            browser.close()
        server.shutdown()
        assert not errors, errors


if __name__ == '__main__':
    main(Path(sys.argv[1]).resolve())
