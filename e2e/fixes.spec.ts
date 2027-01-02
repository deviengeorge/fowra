import { expect, test } from '@playwright/test';
import { acknowledge, at, button, card, chip, createRoom, dialog, nav, startSession, hold, open } from './helpers';

test.beforeEach(async ({ page }) => {
  await at(page, 0);
  await createRoom(page);
});

/** علي plays alone for an hour, then the clock is stopped and the check opened */
const oneHour = async (page: import('@playwright/test').Page) => {
  await startSession(page, ['علي', 'عمر']);
  await chip(page, 'علي').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 60);
  await button(page, 'الحساب').click();
  await button(page, 'وقّف العداد وحاسب').click();
  await acknowledge(page, 'قول للستاف يوقف العداد');
};

test('receipt is available before paying', async ({ page }) => {
  await oneHour(page);
  await open(page, 'علي');
  await card(page, 'علي').getByRole('button', { name: 'الإيصال' }).click();
  await expect(dialog(page).getByRole('img', { name: 'إيصال علي: 60 ج' })).toBeVisible();
});

test('group summary is one message', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined }));
  await oneHour(page);
  await button(page, 'ابعت الملخص للجروب').click();
  await expect(page.getByRole('status')).toHaveText('الملخص اتنسخ، الزقه في الجروب');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('علي: 60 ج (لعب ساعة)');
});

test('looking at the check does not stop the clock', async ({ page }) => {
  await startSession(page, ['علي']);
  await chip(page, 'علي').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 30);
  await button(page, 'الحساب').click();
  await expect(card(page, 'علي').locator('.money')).toHaveText('30 ج');
  await button(page, 'رجوع للقعدة').click();
  await at(page, 60);
  await expect(chip(page, 'علي')).toContainText('1:00:00');
});

test('a wrong price can be fixed in the open session', async ({ page }) => {
  await startSession(page, ['علي']);
  await button(page, /· عدّل$/).click();
  await dialog(page).getByLabel('سعر السنجل في الساعة').fill('100');
  await button(page, 'احفظ').click();
  await chip(page, 'علي').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 60);
  await expect(chip(page, 'علي')).toContainText('100 ج');
});

test('order something that is not on the menu', async ({ page }) => {
  await startSession(page, ['علي']);
  await button(page, /^الطلبات/).click();
  await button(page, '+ حاجة تانية').click();
  await dialog(page).getByLabel('الصنف').fill('قهوة');
  await dialog(page).getByLabel('السعر').fill('25');
  await button(page, 'اختار مين أخده').click();
  await dialog(page).getByRole('button', { name: 'علي' }).click();
  await button(page, 'تمام').click();
  await expect(page.getByRole('listitem')).toContainText('قهوة');
  await expect(page.getByRole('region', { name: 'طلبات علي' })).toContainText('25 ج');
});

test('several of the same drink in one go', async ({ page }) => {
  await startSession(page, ['علي', 'عمر']);
  await button(page, /^الطلبات/).click();
  await button(page, /^بيبسي/).click();
  for (const name of [/علي/, /علي/, /عمر/]) await dialog(page).getByRole('button', { name }).click();
  await expect(dialog(page).getByRole('button', { name: /علي/ })).toContainText('×2');
  await button(page, 'تمام').click();
  await expect(page.getByRole('listitem')).toHaveCount(2); // one line per person per item
  await expect(page.getByRole('region', { name: 'طلبات علي' })).toContainText('×2');
});

test('an accidental stop can be undone', async ({ page }) => {
  await startSession(page, ['علي']);
  await chip(page, 'علي').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 30);
  await hold(page, button(page, 'إيقاف'));
  await acknowledge(page, 'قول للستاف يوقف العداد');
  await button(page, 'رجّع العداد').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 60);
  await expect(chip(page, 'علي')).toContainText('1:00:00');
});

test('picking players says the clock is not running yet', async ({ page }) => {
  await startSession(page, ['علي']);
  await chip(page, 'علي').click();
  await expect(page.getByText('العداد لسه واقف، دوس ابدأ')).toBeVisible();
});

test('the shop number can replace the clock', async ({ page }) => {
  await oneHour(page);
  await button(page, 'التشيك طلع رقم تاني؟').click();
  await dialog(page).getByRole('spinbutton').fill('50');
  await button(page, 'احفظ').click();
  await expect(card(page, 'علي').locator('.money')).toHaveText('50 ج');
});

test('mark who already paid', async ({ page }) => {
  await oneHour(page);
  await open(page, 'علي');
  const paid = card(page, 'علي').getByRole('button', { name: /دفع/ });
  await expect(paid).toHaveText('علّم إنه دفع');
  await paid.click();
  await expect(paid).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.totals b').last()).toHaveText('0 ج');
});

test('a test session can be deleted from history', async ({ page }) => {
  await oneHour(page);
  await button(page, 'تم الدفع').click();
  await button(page, 'أيوه، اتدفع').click();
  await button(page, 'امسح القعدة من السجل').click();
  await button(page, 'امسح القعدة').click();
  await expect(page.getByText('لسه مفيش قعدات مدفوعة')).toBeVisible();
});

test('a deleted order can be brought back', async ({ page }) => {
  await startSession(page, ['علي']);
  await button(page, /^الطلبات/).click();
  await button(page, /^بيبسي/).click();
  await dialog(page).getByRole('button', { name: /علي/ }).click();
  await button(page, 'تمام').click();
  await button(page, 'امسح الطلب').click();
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await button(page, 'رجّع بيبسي اللي اتمسح').click();
  await expect(page.getByRole('listitem')).toContainText('بيبسي');
});

test('renaming a player fixes the open session too', async ({ page }) => {
  await startSession(page, ['علي']);
  await nav(page, 'الزباين');
  await button(page, 'عدّل').click();
  await dialog(page).getByLabel('الاسم').fill('علاء');
  await button(page, 'احفظ').click();
  await nav(page, 'الرئيسية');
  await page.getByRole('link', { name: /كمّل الماتش/ }).click();
  await expect(chip(page, 'علاء')).toBeVisible();
});

test('a clock left running for hours is flagged', async ({ page }) => {
  await startSession(page, ['علي']);
  await chip(page, 'علي').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 179);
  await expect(chip(page, 'علي')).toContainText('2:59:00');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await at(page, 180);
  await expect(page.getByRole('alert')).toContainText('نسيتوه');
});

test('a quantity can be taken back down to zero', async ({ page }) => {
  await startSession(page, ['علي']);
  await button(page, /^الطلبات/).click();
  await button(page, /^بيبسي/).click();
  const ali = dialog(page).getByRole('group', { name: 'علي' });
  await ali.getByRole('button', { name: /علي/ }).click();
  await ali.getByRole('button', { name: /علي/ }).click();
  await button(page, 'تمام').click();
  await button(page, /^بيبسي/).click();
  await ali.getByRole('button', { name: 'شيل واحد' }).click();
  await ali.getByRole('button', { name: 'شيل واحد' }).click();
  await expect(ali.getByRole('button')).toHaveCount(1);
  await button(page, 'تمام').click();
  await expect(page.getByRole('listitem')).toHaveCount(0);
});

test('playing on after a typed check drops the typed number', async ({ page }) => {
  await oneHour(page);
  await button(page, 'التشيك طلع رقم تاني؟').click();
  await dialog(page).getByRole('spinbutton').fill('50');
  await button(page, 'احفظ').click();
  await button(page, 'رجوع للقعدة').click();
  await chip(page, 'علي').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 120);
  await expect(chip(page, 'علي')).toContainText('120 ج');
});

test('the shop number cannot be below the orders', async ({ page }) => {
  await startSession(page, ['علي']);
  await button(page, /^الطلبات/).click();
  await button(page, /^بيبسي/).click();
  await dialog(page).getByRole('button', { name: /علي/ }).click();
  await button(page, 'تمام').click();
  await button(page, 'الحساب').click();
  await button(page, 'التشيك طلع رقم تاني؟').click();
  await dialog(page).getByRole('spinbutton').fill('5');
  await button(page, 'احفظ').click();
  await expect(dialog(page)).toBeVisible();
});

test('idle players sit side by side with unbroken names', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await startSession(page, ['علي', 'عمر', 'عبدالرحمن السيد']);
  const top = async (name: string) => (await chip(page, name).boundingBox())!.y;
  expect(await top('علي')).toBe(await top('عمر'));
  expect((await chip(page, 'عبدالرحمن السيد').locator('strong').boundingBox())!.height).toBeLessThan(35);
});

test('a stop from the check page can be undone', async ({ page }) => {
  await oneHour(page);
  await button(page, 'رجّع العداد').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 90);
  await expect(card(page, 'علي').locator('.money')).toHaveText('90 ج');
});

test('people who never played are one line on the check', async ({ page }) => {
  await oneHour(page);
  await expect(card(page, 'عمر')).toHaveCount(0);
  await expect(page.getByText('ما لعبوش: عمر')).toBeVisible();
});

test('confirming payment does not look like a delete', async ({ page }) => {
  await oneHour(page);
  await button(page, 'تم الدفع').click();
  await expect(button(page, 'أيوه، اتدفع')).toHaveClass('go');
});

test('home says a stopped session is waiting to be settled', async ({ page }) => {
  await oneHour(page);
  await nav(page, 'الرئيسية');
  await expect(page.getByRole('link', { name: /حاسبوا أو كمّلوا/ })).toBeVisible();
});

test('each player gets their own cost on WhatsApp', async ({ page }) => {
  await oneHour(page);
  await nav(page, 'الزباين');
  await button(page, 'عدّل').first().click();
  await dialog(page).getByLabel('رقم الواتساب (اختياري)').fill('01012345678');
  await button(page, 'احفظ').click();
  await nav(page, 'الرئيسية');
  await page.getByRole('link', { name: /حاسبوا أو كمّلوا/ }).click();
  await button(page, 'الحساب').click();
  await open(page, 'علي');
  const href = (await card(page, 'علي').getByRole('link', { name: 'ابعتله واتساب' }).getAttribute('href'))!;
  expect(href).toContain('https://wa.me/201012345678?text=');
  expect(decodeURIComponent(href)).toContain('علي، عليك 60 ج');
});

test('transfer number goes into messages, and an unpaid share shows as a debt', async ({ page }) => {
  await startSession(page, ['علي', 'عمر']);
  await chip(page, 'علي').click();
  await chip(page, 'عمر').click();
  await button(page, 'ابدأ سنجل').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 60);
  await button(page, 'الحساب').click();
  await button(page, 'وقّف العداد وحاسب').click();
  await acknowledge(page, 'قول للستاف يوقف العداد');
  await button(page, 'ضيف رقم إنستاباي أو محفظة').click();
  await dialog(page)
    .getByLabel(/إنستاباي/)
    .fill('ali@instapay');
  await button(page, 'احفظ').click();
  await open(page, 'علي');
  await expect(card(page, 'علي').getByRole('link', { name: 'ابعتله واتساب' })).toHaveAttribute(
    'href',
    /ali%40instapay/,
  );
  await open(page, 'عمر');
  await card(page, 'عمر').getByRole('button', { name: 'علّم إنه دفع' }).click();
  await button(page, 'تم الدفع').click();
  await button(page, 'أيوه، اتدفع').click();
  await nav(page, 'الرئيسية');
  await expect(page.getByRole('link', { name: /لسه ما اتدفعش/ })).toContainText('ج');
  await nav(page, 'السجل');
  await expect(page.getByRole('heading', { name: 'لسه عليهم فلوس' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'فكّره على واتساب' })).toHaveAttribute('href', /wa\.me.*ali%40instapay/);
});

test('a new session offers the last crew in one tap', async ({ page }) => {
  await startSession(page, ['علي', 'منى']);
  await button(page, 'إلغاء القعدة').click();
  await dialog(page).getByRole('button', { name: 'امسح القعدة' }).click();
  await startSession(page, ['سيد']);
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('ps-room')!);
    d.sessions[0].status = 'paid';
    localStorage.setItem('ps-room', JSON.stringify(d));
  });
  await page.goto('/app/');
  await page.locator('button.card', { hasText: 'أرينا' }).click();
  await button(page, /نفس شلة المرة اللي فاتت/).click();
  await expect(chip(page, 'سيد')).toBeVisible();
  await expect(chip(page, 'علي')).toHaveCount(0);
});

test('a result is saved and both sides keep playing', async ({ page }) => {
  await startSession(page, ['علي', 'منى']);
  await chip(page, 'علي').click();
  await chip(page, 'منى').click();
  await button(page, /^ابدأ/).click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await button(page, '+ سجّل نتيجة').click();
  await dialog(page).getByRole('button', { name: 'منى' }).click();
  await dialog(page).getByLabel('جوان الكسبان').fill('3');
  await dialog(page).getByLabel('جوان الخسران').fill('1');
  await button(page, 'احفظ النتيجة').click();
  await expect(page.locator('.pitch .chip')).toHaveCount(2);
  await expect(page.locator('.match')).toContainText('منى3 - 1علي');
  await expect(page.locator('.kooz')).toContainText('الكوز: علي');
  await page.locator('.kooz').click();
  await expect(page).toHaveURL(/sheet=kooz$/);
  await expect(dialog(page)).toContainText('علي');
  // the show records itself, then goes out as a video file
  await dialog(page).getByRole('button', { name: 'شغّل' }).click();
  const send = dialog(page).getByRole('button', { name: 'ابعت الفيديو' });
  await expect(send).toBeEnabled({ timeout: 20_000 });
  const download = page.waitForEvent('download');
  await send.click();
  expect((await download).suggestedFilename()).toMatch(/^kooz\.(mp4|webm)$/);
  await page.goBack();
  await expect(dialog(page)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.match')).toContainText('منى');
  // a result goes only after a yes
  await button(page, 'امسح النتيجة').click();
  await expect(page.locator('.match')).toHaveCount(1);
  await dialog(page).getByRole('button', { name: 'امسح النتيجة' }).click();
  await expect(page.locator('.match')).toHaveCount(0);
});

test('undoing a stop on the check drops the typed number', async ({ page }) => {
  await oneHour(page);
  await button(page, 'التشيك طلع رقم تاني؟').click();
  await dialog(page).getByRole('spinbutton').fill('50');
  await button(page, 'احفظ').click();
  await button(page, 'رجّع العداد').click();
  await acknowledge(page, 'قول للستاف يشغّل سنجل');
  await at(page, 120);
  await expect(page.locator('.totals b').first()).toHaveText('120 ج');
});

test('a stopped check does not keep ticking', async ({ page }) => {
  await page.addInitScript(() => {
    const live = new Set<number>();
    (window as unknown as { seconds: Set<number> }).seconds = live;
    const set = window.setInterval.bind(window);
    const clear = window.clearInterval.bind(window);
    window.setInterval = ((fn: () => void, ms: number) => {
      const id = set(fn, ms);
      if (ms === 1000) live.add(id);
      return id;
    }) as typeof window.setInterval;
    window.clearInterval = (id) => {
      live.delete(id as number);
      clear(id);
    };
  });
  await page.reload();
  await oneHour(page);
  await expect.poll(() => page.evaluate(() => (window as unknown as { seconds: Set<number> }).seconds.size)).toBe(0);
});

test('undoing a multi stop asks the staff to turn it on, not to switch', async ({ page }) => {
  await startSession(page, ['علي', 'عمر', 'منى']);
  for (const name of ['علي', 'عمر', 'منى']) await chip(page, name).click();
  await button(page, 'ابدأ مالتي').click();
  await acknowledge(page, 'قول للستاف يحوّل مالتي');
  await at(page, 30);
  await hold(page, button(page, 'إيقاف'));
  await acknowledge(page, 'قول للستاف يوقف العداد');
  await button(page, 'رجّع العداد').click();
  await acknowledge(page, 'قول للستاف يشغّل مالتي');
});
