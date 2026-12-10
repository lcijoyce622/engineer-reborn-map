# T-002 給 Gemini 的素材指令與規格

每段是一張圖。生好後把原圖(PNG)放回對話,我負責檢查透明底、切開、縮成網站用的尺寸、壓縮、命名,放進 `public/theme/default/`。

## 交回來的原圖要求(每段都一樣)

- 格式:PNG,透明底。
- 檢查透明底:打開圖,背景是灰白格子「畫在圖上」的話不是真的透明(Gemini 常這樣)。遇到就請它重生一次;還是不行,改要「純白底」也可以,我這邊去背。
- 一張圖裡每個圖示之間要留空隙,不要互相碰到,也不要被圖片邊緣切到。
- 圖上不要有任何文字。

## 規格總表

「原圖」是請 Gemini 生的大小;「網站用」是我縮好放進網站的檔案。網站用的一律是 WebP(透明底、檔案小)。

| 段 | 內容 | 原圖比例 | 原圖最小尺寸 | 每個圖示在原圖至少 | 網站用尺寸 | 網站用單檔上限 | 畫面上顯示大小 |
|---|---|---|---|---|---|---|---|
| 1 | 10 個職業圖示 | 16:9 | 2048×1152 | 320×320 | 128×128 | 15 KB | 篩選按鈕 24、地圖點 30、小卡 20、詳細面板 48 |
| 2 | 8 個介面裝飾 | 16:9 | 2048×1152 | 320×320 | 128×128 | 10 KB | 16～42 |
| 3 | 5 個資金門檻圖示 | 21:9 | 2560×1097 | 320×320 | 128×128 | 10 KB | 標籤 16、詳細面板 32 |
| 4 | 開場角色 | 2:3(直的) | 1024×1536 | 整張 | 480×720 | 80 KB | 電腦約 240×360、手機約 160×240 |
| 5 | 網站 logo 圖示 | 1:1 | 1024×1024 | 整張 | 128×128 | 15 KB | 頂欄 28 |

網站用的檔名(放在 `public/theme/default/`):

- 職業(順序照指令 1～10):`jobs/drink.webp`、`jobs/fried.webp`、`jobs/fastFood.webp`、`jobs/convenience.webp`、`jobs/eggCake.webp`、`jobs/duckHead.webp`、`jobs/fruit.webp`、`jobs/breakfast.webp`、`jobs/coffee.webp`、`jobs/laundry.webp`
- 裝飾:`ui/star-face.webp`、`ui/star.webp`、`ui/medallion.webp`、`ui/crown.webp`、`ui/coin.webp`、`ui/sparkle.webp`、`ui/swords.webp`、`ui/money-bag.webp`
- 資金門檻:`tiers/severance.webp`、`tiers/savings.webp`、`tiers/pension.webp`、`tiers/richDad.webp`、`tiers/secret.webp`
- 開場角色:`intro/hero.webp`
- logo:`brand/logo.webp`

## 1. 十個職業圖示

```
A sprite sheet of 10 cute game item icons arranged in a 5 by 2 grid, 16:9 image, each icon centered in its own cell with generous transparent space between icons; no icon touches another icon or the image edge.
Style: glossy chibi mobile-game icon, thick dark navy outline (#1f2a44), soft cel shading with a white highlight on the upper left, bright candy colors, slight 3/4 view, each icon still readable when shrunk to 32 pixels.
Each icon mixes a Taiwanese food or shop with a fantasy RPG class prop, in this order:
1. bubble milk tea in a round alchemy potion flask with bubbles (teal accent)
2. golden fried chicken cutlet crossed with a small battle axe (orange-red accent)
3. cheeseburger with a knight's shield behind it (green accent)
4. tiny convenience store building with a 24-hour clock and a gate key (blue accent)
5. Taiwanese egg cake waffle mold with a blacksmith hammer (yellow accent)
6. braised duck neck snack on a skewer with a monk's prayer bead loop (brown accent)
7. green guava fruit with a druid leaf staff (lime green accent)
8. sunny-side-up egg on toast with a glowing sunrise magic circle (warm yellow accent)
9. pour-over coffee kettle with a small lute and music notes (coffee brown accent)
10. coin laundry washing machine wearing a wizard hat (purple accent)
Output a PNG with a real transparent background (alpha channel), not a checkerboard pattern. No text, no letters, no numbers. Original design only: do not imitate Pokémon, Dragon Quest, Final Fantasy, or any existing game art.
```

## 2. 介面裝飾

```
A sprite sheet of 8 cute game UI decoration icons arranged in a 4 by 2 grid, 16:9 image, each centered in its own cell with generous transparent space between icons; no icon touches another icon or the image edge.
Style: glossy chibi mobile-game UI, thick dark navy outline (#1f2a44), soft cel shading, white highlight on upper left, candy colors.
In this order:
1. a smiling golden star with blush cheeks
2. a small plain golden star badge
3. a round teal medallion with a golden star in the middle
4. a golden crown with three pink gems
5. a single shiny gold coin with a star stamp
6. a four-point white-gold sparkle
7. two crossed cartoon swords
8. a fat money bag tied with a red string
Output a PNG with a real transparent background (alpha channel), not a checkerboard pattern. No glow that spreads into the background. No text, no letters, no numbers. Original design only: do not imitate any existing game art.
```

## 3. 資金門檻圖示

```
A sprite sheet of 5 cute game treasure icons in one row, 21:9 image, each centered in its own cell with generous transparent space between icons; no icon touches another icon or the image edge. They show increasing wealth, in this order:
1. one small gold coin
2. a short stack of three gold coins
3. a tall wobbly stack of gold coins
4. an open treasure chest overflowing with gold
5. a closed purple treasure chest with a big question-mark-shaped lock
Style: glossy chibi mobile-game icon, thick dark navy outline (#1f2a44), soft cel shading, white highlight on upper left.
Output a PNG with a real transparent background (alpha channel), not a checkerboard pattern. No text, no letters, no numbers. Original design only.
```

## 4. 開場角色

```
A full-body chibi character illustration for a game intro screen, portrait 2:3 image, character centered with some empty space around, facing slightly left, cheerful but a little dazed.
Character: a young software engineer who just got replaced by AI and is being reborn as a fantasy adventurer — wearing a hoodie with a short adventurer's cape, an ID badge on a lanyard, holding a laptop under one arm and a frying spatula raised like a sword, a small glowing rebirth sparkle circle at their feet.
Style: glossy chibi mobile-game art, thick dark navy outline (#1f2a44), soft cel shading, candy colors matching teal, sunny yellow and pink.
Output a PNG with a real transparent background (alpha channel), not a checkerboard pattern. No text. Original character only: do not resemble any existing anime, game, or real person.
```

## 5. 網站 logo 圖示

```
A single cute game app icon, square 1:1 image, centered with some empty space around: a folded treasure map with a Taiwan-like island shape, a red X marker and a tiny sparkle. Glossy chibi mobile-game style, thick dark navy outline (#1f2a44), soft cel shading, candy colors.
Output a PNG with a real transparent background (alpha channel), not a checkerboard pattern. No text.
```
