"""Exercise the real startup flow with Playwright and Chromium, offline by default."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def check(browser, url, capture):
    context = browser.new_context(viewport={"width": 1280, "height": 820})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    auto = "orbital-capital.v1.auto"
    manual = "orbital-capital.v1.manual"

    def act(name):
        return page.locator(f'button[data-act="{name}"]:visible')

    def slot(key):
        return page.evaluate("(key) => localStorage.getItem(key)", key)

    def screen(name):
        expect(page.locator("body")).to_have_attribute("data-screen", name)

    def start(preset):
        act("newCompany").click()
        page.locator(f'[data-act="selectPreset"][data-id="{preset}"]').click()

    def boot(key="Escape"):
        page.goto(url, wait_until="commit")
        expect(page.locator("body")).to_have_attribute("data-screen", "intro")
        expect(page.locator("#studio-intro")).to_be_focused()
        page.keyboard.press(key)
        screen("title")

    # The splash and replay controls work even before the main game script arrives.
    cold = context.new_page()
    cold.route("**/js/app.js*", lambda route: route.abort())
    cold.goto(url, wait_until="commit")
    expect(cold.locator("#studio-intro")).to_be_focused()
    cold.keyboard.press("Enter")
    expect(cold.locator("body")).to_have_attribute("data-screen", "title")
    cold.locator('[data-act="introReplay"]').click()
    expect(cold.locator("body")).to_have_attribute("data-screen", "intro")
    cold.close()
    boot()
    expect(act("titleContinue")).to_be_disabled()
    # The title shell can be skipped while a first-time web visit is still loading game scripts.
    expect(page.locator("#title-slots")).to_contain_text("비어 있음", timeout=30000)
    if capture:
        page.screenshot(path=str(capture))
    for key in ("Space", "Enter", "Escape"):
        act("introReplay").click()
        screen("intro")
        page.keyboard.press(key)
        screen("title")
    act("introReplay").click()
    page.locator("#studio-intro").click(position={"x": 8, "y": 8})
    screen("title")
    act("introReplay").click()
    screen("title")  # automatic completion
    for section in ("updates", "development"):
        page.locator(f'#title-screen [data-act="logs"][data-id="{section}"]').click()
        expect(page.locator("#dialog-body")).to_contain_text("v1.2.0")
        expect(page.locator("#dialog-body")).to_contain_text("v0.1.0")
        page.keyboard.press("Escape")
    act("titleAccount").click()
    expect(page.locator("#rank-cash")).to_have_text("회사 기록 없음")
    page.locator("#account-close").click()
    start("debt")
    page.keyboard.press("Escape")
    assert slot(auto) is None and slot(manual) is None
    start("debt")
    expect(page.locator("#market-rules")).to_have_value("cycle")
    act("startCompany").click()
    screen("game")
    expect(page.locator("#market-phase")).to_contain_text("평온")
    page.locator('#dashboard [data-act="logs"][data-id="development"]').click()
    expect(page.locator("#dialog-body")).to_contain_text("v1.2.0")
    page.keyboard.press("Escape")
    act("toTitle").click()
    screen("title")
    before = slot(auto)
    page.clock.install()
    page.clock.fast_forward(60000)
    assert slot(auto) == before
    start("broker")
    expect(act("startCompany")).to_be_disabled()
    expect(page.locator("#preserve-auto")).to_be_checked()
    page.locator("#replace-auto").check()
    page.keyboard.press("Escape")
    assert slot(auto) == before and slot(manual) is None
    start("broker")
    page.locator("#market-rules").select_option("classic")
    page.locator("#replace-auto").check()
    act("startCompany").click()
    screen("game")
    assert slot(manual) == before
    expect(page.locator("#market-phase")).to_contain_text("고정 시장")
    act("toTitle").click()
    screen("title")
    broker = slot(auto)
    page.locator('input[value="manual"]').check()
    act("titleContinue").click()
    expect(page.locator("#dialog-title")).to_have_text("수동 저장에서 이어하기")
    page.keyboard.press("Escape")
    assert slot(auto) == broker and slot(manual) == before
    act("titleContinue").click()
    act("resumeConfirm").click()
    screen("game")
    expect(page.locator("#market-phase")).to_contain_text("평온")
    act("toTitle").click()
    screen("title")
    page.evaluate("(k) => localStorage.setItem(k, 'broken')", auto)
    boot()
    expect(page.locator("#title-slots")).to_contain_text("읽기 오류")
    expect(page.locator('input[value="auto"]')).to_be_disabled()
    expect(page.locator('input[value="manual"]')).to_be_checked()
    start("free")
    expect(act("startCompany")).to_be_disabled()
    assert page.locator("#preserve-auto").count() == 0
    page.keyboard.press("Escape")
    assert slot(auto) == "broken" and slot(manual) == before
    page.set_viewport_size({"width": 375, "height": 812})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    act("titleAccount").click()
    expect(page.locator("#rank-cash")).to_contain_text("CR")
    page.locator("#account-close").click()
    page.evaluate("""() => sessionStorage.setItem('orbital.account.session',JSON.stringify({
      user:{id:'11111111-1111-1111-1111-111111111111',name:'테스트 대표'}, token:'a'.repeat(64),server:'http://127.0.0.1:8717'}))""")
    boot()
    expect(page.locator("#title-profile")).to_have_text("테스트 대표")
    expect(act("titleContinue")).to_be_disabled()
    start("free")
    act("startCompany").click()
    screen("game")
    expect(page.locator("#dock-dialog")).to_be_visible()
    assert slot(auto) == "broken" and slot(manual) == before
    assert slot("orbital-capital.v1.user-11111111-1111-1111-1111-111111111111-auto")
    # Return to the guest profile and install a pre-ruleset, fully cleared save.
    page.evaluate("""() => {
      sessionStorage.clear();
      const s=Economy.newGame();s.day=72;s.cash=1e9;s.story.scene='completed';s.dockPage='done';
      for(const r of s.markets)Economy.merge(s,r.id,true);
      s.leisure.owned=Leisure.catalog.map(i=>i.id);
      s.leisure.auction={invited:true,lot:null,history:[]};
      delete s.marketRules;delete s.cycleSince;
      localStorage.setItem('orbital-capital.v1.auto',JSON.stringify(s));
    }""")
    boot()
    expect(page.locator("#title-slots")).to_contain_text("특별 운송 개방")
    act("titleContinue").click()
    expect(page.locator("#management-benefits")).to_contain_text("완주 기업 특별 운송")
    page.locator('#management-benefits [data-act="marketPhase"]').click()
    act("activateMarket").click()
    expect(page.locator("#dialog-title")).to_contain_text("분쟁")
    page.keyboard.press("Escape")
    page.locator('#management-benefits [data-nav="freight"]').click()
    page.locator('[data-act="freightAccept"][data-id="relay"]').click()
    expect(page.locator("#workspace")).to_contain_text("관문 중계기 → 탈로스")
    boot()
    act("titleContinue").click()
    expect(page.locator("#market-phase")).to_contain_text("분쟁")
    page.locator('#management-benefits [data-nav="freight"]').click()
    expect(page.locator('[data-act="freightAccept"][data-id="relay"]')).to_be_disabled()
    page.locator('#nav [data-nav="dashboard"]').click()
    expect(page.locator('[data-act="galaxy"][data-id="vesper"]')).to_be_disabled()
    page.evaluate("""() => {
      const legacy=Economy.newGame('debt');legacy.cash=4000000;legacy.day=205;
      localStorage.setItem('orbital-capital.v1.manual',JSON.stringify(legacy));
    }""")
    act("loads").click()
    page.locator('[data-act="load"][data-id="manual"]').click()
    page.locator('[data-act="galaxy"][data-id="vesper"]').click()
    expect(page.locator('#map-system')).to_have_text('VESPER SYSTEM')
    expect(page.locator('#node-labels button',has_text='네레이드')).to_be_hidden()
    page.locator('#node-labels button',has_text='사블').click()
    page.locator('[data-act="openMarket"]').click()
    expect(page.locator('#workspace')).to_contain_text('태양 포집 코일')
    page.locator('#workspace [data-act="routeSetup"]').click()
    page.locator('#routeFrom').select_option('sable')
    page.locator('#routeTo').select_option('opal')
    expect(page.locator('#routeQuote')).to_contain_text('관문료 500 CR')
    act("routeStart").click()
    page.locator('#nav [data-nav="stocks"]').click()
    page.locator('#workspace [data-act="stock"][data-id="VGT"]').click()
    expect(page.locator('#dialog-title')).to_contain_text('베스퍼 관문운수')
    page.keyboard.press('Escape')
    page.locator('#market-phase').click()
    page.locator('#raise-difficulty').select_option('siege')
    act('raiseDifficulty').click()
    expect(page.locator('#dialog-body')).to_contain_text('극한 봉쇄')
    page.keyboard.press('Escape')
    page.locator('#nav [data-nav="dashboard"]').click()
    page.locator('[data-act="galaxy"][data-id="prism"]').click()
    expect(page.locator('#node-labels button',has_text='오팔')).to_be_visible()
    act('dispatch').click()
    expect(page.locator('#dialog-title')).to_contain_text('관문 너머의 빈 귀환편')
    page.locator('[data-act="dispatchChoice"][data-id="gate/open/0"]').click()
    expect(page.locator('#dialog-body')).to_contain_text('회신 예정')
    page.keyboard.press('Escape')
    act('save').click()
    page.wait_for_function("JSON.parse(localStorage.getItem('orbital-capital.v1.manual')).dispatch?.id === 'gate'")
    page.evaluate("""() => {
      const key='orbital-capital.v1.manual', s=LocalSave.validate(JSON.parse(localStorage.getItem(key)));
      while(!Economy.step(s)) {}
      localStorage.setItem(key,JSON.stringify(s));
    }""")
    act('loads').click()
    page.locator('[data-act="load"][data-id="manual"]').click()
    act('dispatch').click()
    expect(page.locator('#dialog-body')).to_contain_text('오팔 감정사')
    page.locator('[data-act="dispatchChoice"][data-id="gate/reply/1"]').click()
    expect(page.locator('#dialog-body')).to_contain_text('은하 간 선적 관문료 면제')
    expect(page.locator('#dialog-body')).to_contain_text('4회 결산')
    page.keyboard.press('Escape')
    act('sectorNews').click()
    act('enableNews').click()
    expect(page.locator('#dialog-body')).to_contain_text('최근 사건')
    page.keyboard.press('Escape')
    act('save').click()
    page.wait_for_function("!!JSON.parse(localStorage.getItem('orbital-capital.v1.manual')).news")
    page.evaluate("""() => {
      const key='orbital-capital.v1.manual', s=LocalSave.validate(JSON.parse(localStorage.getItem(key)));
      for(let d=0;d<180&&!s.news.active.some(SectorNews.waiting);d++)while(!Economy.step(s)) {}
      if(!s.news.active.some(SectorNews.waiting))throw Error('missing decision');
      localStorage.setItem(key,JSON.stringify(s));
    }""")
    act('loads').click()
    page.locator('[data-act="load"][data-id="manual"]').click()
    expect(act('sectorNews')).to_contain_text('결단 요청')
    act('sectorNews').click()
    expect(act('newsChoice')).to_have_count(3)
    act('newsChoice').first.click()
    expect(act('newsChoice')).to_have_count(0)
    expect(page.locator('#dialog-body')).to_contain_text('성사')
    assert not errors, errors
    context.close()
    print("PASS title, slots, account isolation, mobile layout, D205 galaxy maps, cross-galaxy route, stock quote, difficulty and two-stage D205 port dispatch, sector news enrollment and a paid decision")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default=(Path(__file__).resolve().parents[1] / "game/index.html").as_uri())
    parser.add_argument("--chrome", help="Installed Chromium/Chrome executable")
    parser.add_argument("--capture", type=Path, help="Save the verified desktop title screen")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chrome)
        check(browser, args.url, args.capture)
        browser.close()
