[← Charles · 作品集](../README.md)　/　维护手册

# 从源码到展厅

网站由原生 HTML、CSS 和 JavaScript 构成，通过 GitHub Pages 发布。首页、摄影展与浮光乐园使用独立样式；文章使用 Tailwind。字体 Syne、JetBrains Mono 及前端库随站点一起发布。

## 预览与构建

只想看效果？在仓库根目录启动静态服务器即可，已有的 HTML、脚本包和图片都能直接使用。

```sh
python -m http.server 4173 --bind 127.0.0.1
```

本地入口：[中文首页](http://127.0.0.1:4173/?lang=zh) · [English](http://127.0.0.1:4173/?lang=en) · [摄影展](http://127.0.0.1:4173/gallery.html) · [浮光乐园](http://127.0.0.1:4173/game.html)

要改源码，使用 Node.js 和 npm（本项目已在 Node.js 24 上验证）。首次运行 `npm ci`，然后按改动选择命令。完整命令见 [package.json](../package.json)。

| 改了什么 | 在根目录运行 |
| --- | --- |
| 首页结构、项目、动效、配乐、摄影展、浮光乐园或翻译 | `npm run build:home` |
| 摄影原图或清单 | `npm run build:images`，再运行 `npm run build:home` |
| 文章的 Tailwind 样式 | `npm run build:css` |
| 图标与签名 | `npm run build:icons`，再运行 `npm run build:home` |
| 完整日常构建 | `npm run build`（依次处理缩略图、页面与脚本、Tailwind、图标） |
| 检查翻译与静态页面 | `npm run test:i18n` |
| 运行全部测试 | `node --test tests/*.test.mjs` |

**先改源文件，再提交生成结果。** `index.html`、`gallery.html` 和 `game.html` 由模板生成，不要直接修改。`build:home` 还会处理各页面的翻译标记，生成 `js/i18n.min.js`、`js/gallery.min.js`、`js/park.min.js`、`js/home.min.js`、`js/spatial.min.js` 和静态回退图。部分资源地址带有[内容哈希](../scripts/asset-url.mjs)，修改相关样式或脚本后要重新构建页面。提交前用 `git status --short` 核对改动。

## 修改内容

### 项目、荣誉与双语文案

- [首页模板](../scripts/build-home.mjs) 管理章节、导航、项目顺序和卡片摘要。[中文详情](../js/project-data.mjs)与[英文详情](../js/project-data.en.mjs)使用相同的项目 ID，既供构建静态内容，也供弹窗读取。调整作品顺序时同步核对[版画顺序](../scripts/print-composition.mjs)。
- [翻译目录](../js/locales.mjs)按稳定的键存放 `[中文, English, 可选的原始文案]`。新文案注册后由[构建脚本](../scripts/i18n-markup.mjs)匹配，也可以显式添加 `data-i18n="key"`。图标和文字混排时只标记文本所在的元素。动态更新请使用 `siteI18n.setText()` 或 `siteI18n.setAttribute()`。
- [语言切换](../js/i18n.js)优先读取地址栏的 `?lang=zh` 或 `?lang=en`，其次是 `localStorage` 中的偏好，默认中文。同源标签页会同步语言。存储不可用时，站内链接继续传递语言参数。切换时应保留打开的项目、文章筛选和游戏状态。
- [手写签名](../scripts/charles-mark.mjs)供导航和页脚共用。[图标脚本](../scripts/build-mark.mjs)只截取首字母 C，生成浏览器标签页和触屏图标。

### 浮光乐园 · 第一人称漫游

- [页面模板](../scripts/park.mjs)和[样式](../css/park.css)负责界面。[入口模块](../js/park.mjs)管理键鼠、触屏、暂停和全屏；[导览图与展台](../js/park/guide.mjs)共享[双语展签](../js/park/words.mjs)。电脑按 `M` 定位，`WASD` 行走，鼠标转头，`Shift` 奔跑，空格跳跃，`E` 互动，`Esc` 返回。手机建议横屏，左摇杆行走，右侧滑动转头；不支持自动横屏时可手动旋转。
- [平面图](../js/park/plan.mjs)从首页版画和摄影展清单读取顺序，统一导览、碰撞和可互动范围。改动岸线、桥梁或墙壁时，同步修改[园景](../js/park/scenery.mjs)、[布展](../js/park/exhibits.mjs)并运行 `node --test tests/park.test.mjs`。测试逐个核对步道、传送落点、照片与原图。
- [场景](../js/park/motion.mjs)共用一个 WebGL 2 渲染器。近处调用首页的 `createModel`；远处显示[十幅透明投影](../assets/park-distant.webp)，按 `portraits` 顺序排为 5 × 2 格，每格 256 像素，正交视野宽 5.6。摄影馆先加载一张[远景拼版](../assets/park-gallery.webp)，走近才逐幅加载缩略图。星印只保存在此浏览器的 `charles-park-stamps-v1` 中，知识库演示不会联网或写入本地存储。

### 光阴与四季 · 浮光三景

- `T`、右上角的时钟或 04 号 NEXUS 展台都能打开[光阴盘](../js/park/almanac.mjs)。游园时八分钟过一天。拖动时间会定格，点击「时间流转」继续，天气可独立固定或随时间变化。开启「减少动态效果」时默认定格，可手动恢复走时。画境保留各自的天空。
- [湖面和天空](../js/park/art.mjs)共享日照、暮色、雨量和雨后彩虹。[天气](../js/park/weather.mjs)在镜头周围绘制花瓣、雨、落叶、雪和流星。[环境声](../js/park/soundscape.mjs)共用配乐的音频上下文，实时合成风雨、水声、脚步、钟声与马达；顶栏音符一起开关。
- 主园区按 `F`，从导览图、05 号展台或 `game.html?lang=zh#flight` 进入[无人机航拍](../js/park/aerial.mjs)。`WASD` 移动，鼠标转向，空格上升、`Shift` 下降，`R` 在全景、摩天轮和俯视机位之间切换，`E` 返航。触屏用摇杆、滑动和右侧升降键。飞行姿态与步行位置分开，靠近气球和摩天轮时会自动抬升。
- 按 `P` 或相机按钮[冲印](../js/park/postcard.mjs)无界面的明信片。拍到第三张航拍后显示 2160 × 1000 的三联照，可切换回单张。只在当前页面内存保留最近三张航拍裁片，不上传、不写入本地存储；刷新前请保存。联程车票和航拍底片各自独立。

### 借一天给湖 · 万物生长

- 从乐园开场、导览图、07 号北斗水质监测船展台或 `game.html?lang=zh#lakeside` 入座。也可以绕环道走到 08 和 09 号岛之间的栈桥，向东走近长椅按 `E`。鼠标或触屏可自由转头；桌面静置五秒会收起控件，挪动鼠标即可唤回。
- [湖畔时序](../js/park/phenology.mjs)用 96 秒从 05:24 走到 22:30。`E` 留住光线或继续，末尾可重看。减少动态效果时改为逐幕切换。`R` 唤猫，`P` 印一张带园内时刻和日出邮戳的明信片。`Q` 起身，恢复原先的光阴与天气；若在 `T` 光阴盘里主动改过设置，则保留新选择。触屏点相应图标或文字。
- [列车、监测船、鸭群与雾](../js/park/life.mjs)是主园区常驻景物。双尾迹沿过去的航线采样，声场用同一条航线定位马达。[近景](../js/park/lakeside.mjs)用猫铃引出金蝶，一笔写完爱心再散成萤火。[倒影](../js/park/mirror.mjs)只在入座时按需绘制，复用渲染器与低分辨率缓冲。运行 `node --test tests/lakeside.test.mjs` 检查栈桥连通、时序恢复、航线间距与笔迹闭合。

### 暮色三联 · 走进照片

- 首页和独立摄影展中，打开带金色菱形的照片，点「走进照片」。乐园里可从「入画漫游」的胶片进入，或走到摄影馆对应画框前，按 `E` 近看，再按一次进入。三个直达地址分别以 `#lens-dusk`、`#lens-blue`、`#lens-harbor` 结尾。
- [摄影底片](../js/exhibition.mjs)按照片文件名关联作品，不依赖挂画次序。[海天投影](../js/park/afterlight.mjs)保留原片的云和岸线，延伸画幅外的景色。可行走的栈桥、灯塔和远处的城镇是为这段漫游创作的场景。更换原片后调整 `horizon`（地平线距顶边的比例），运行 `node scripts/build-coast.mjs` 生成 2048 × 1536 的 WebP 纹理，再运行 `npm run build:home`。
- 镜头拉回[栈桥](../js/park/pier.mjs)时，行走或跳跃可随时接管。减少动态效果时直接落在栈桥上。`E` 放飞海鸥、扬帆或点亮海灯，`R` 固定机位切换时刻。`M` 可直接选片并重新取景；`Q` 回到当前照片的画框。触屏可点对应按钮。
- 三个时刻各拍一次，`P` 或相机按钮会冲印 2160 × 1000 的三联照。重拍只替换当前一格，拍摄顺序不限。底片与航拍、联程车票分开存放，只保留在当前页面内存中，刷新前请保存。[测试](../tests/afterlight.test.mjs)覆盖画框回位、栈桥连通性、斜向放灯和重拍。

### 入画漫游

从标题页或导览图选择「入画漫游」，也可以从 PID 调参、知识库、智能时钟、共享无人机柜、监测船、非遗织锦、电子琴和个人网站的互动卡进入对应画境；返回时保留原来的站位。星夜按 `E` 起飞或落地，山水按 `E` 乘船或上岸（前进加速、后退逆流、左右掌舵），汴河按 `E` 放飞天灯。手机使用同一套摇杆和互动按钮。步行接近金色标记可收集画印，进度以 `charles-painting-seals-v1` 单独保存在本机。

在画中、主园区和摩天轮上按 `P` 或点相机，会单独渲染一次不含界面的长边 1920 像素画面，再用[明信片](../js/park/postcard.mjs)加上纸边、签名、当日日期、当地邮戳与已收集的画印或星印。照片只在浏览器内生成，点保存才下载。

- [路径与地形](../js/park/regions.mjs)为渲染、导览和碰撞共用的数据源。[画境](../js/park/journey.mjs)复用主园区的渲染器，切换时释放上一个画境的几何体和纹理。[村镇](../js/park/hamlets.mjs)与[远山、河面和天空](../js/park/panorama.mjs)均由代码绘制。
- [江雪](../js/park/river-snow.mjs)与[阿尔勒之夜](../js/park/arles.mjs)分别可从 `game.html?lang=zh#snow`、`#arles` 直达。`E` 登舟，浮漂下沉时再按 `E` 提竿，错过会自动再等。跟着金鱼可转场到阿尔勒，也可按 `Q` 返回原来的岸边。咖啡馆里按 `E` 入座或起身。触屏点相应文字。坐下后可转头和拍照，[等待计时](../js/park/interludes.mjs)在查看地图、明信片和暂停时冻结。
- `node scripts/build-nocturnes.mjs` 用固定随机种子生成江雪、阿尔勒的 4096 × 1024 环景。入座后，《街灯小夜曲》从下一段尚未排程的乐句开始，音乐和十二盏灯共用一个音频时钟，静音时灯光仍可独立运行。
- `node scripts/build-skies.mjs` 单独重绘三幅环景版画。`assets/journey-*.webp` 是各画境入口视角隐藏操作界面后的缩略图，用于选景页；不等于天空纹理。修改后运行 `npm run build:home` 和 `node --test tests/*.test.mjs`。

### 浪上富岳 · 05 号岛的支线

从共享无人机柜进入，或在「入画漫游」选第四幅。插画取意于葛饰北斋的《神奈川冲浪里》和《凯风快晴》。`node scripts/build-fuji.mjs` 重绘远山和浪花两块版；[海面与天光](../js/park/tide.mjs)、[漆鼓、飞鸟、风道和灯火](../js/park/fuji.mjs)在浏览器中实时生成。海面至云端共 54 跳，分为浪花之门、松风之径和云上日出。每 18 跳收一枚画印。

- 朝下一面鼓移动，按空格跳跃。手机左摇杆移动，右下角跳跃；两端都能长按连跳，拇指在跳跃键上滑动也能转向。遇到金羽风道仍按相同方式跳。踏空会回到本次攀登的最高落点；离开画境或重新出发会重置路线，已收画印仍保留。
- 在起点和两处歇脚台按 `E` 或点「无人机观景」可跟飞；再次互动提前结束，回到原来的落点。观景不代收画印。抵达山顶后可重看日出，用相机拍一张加盖富士邮戳的明信片。
- [路线与跳跃](../js/park/course.mjs)共用坐标、半径和高度；[模拟测试](../tests/course.test.mjs)覆盖 12 至 120 帧下的单跳、连跳、迟按和预按、六段风道、逐台复位与观景返航。

### 四款挑战 · 电路城、星环、水园与麦田

从标题页或 01、02 号岛进入电路城，标题页或中心广场进入星环。另两场挑战在「入画漫游」的第 05、06 幅画里，按 `E` 或点互动键开始。分享 `game.html?lang=zh#lab`、`#orbit`、`#garden` 或 `#gold` 可直接打开对应的说明页，点开始后才计时。挑战中 `Esc` 或 `P` 暂停，右上角可静音、暂停或退出。回到画里仍能自由散步、集印和拍照。

| 玩法 | 电脑 / 手机 | 制作笔记 |
| --- | --- | --- |
| 智能车实验场 | 三组预设、三个增益滑杆，行驶时也可调节 | [电路城](../js/park/circuit.mjs)和[横向控制模型](../js/park/control-loop.mjs)共用一条 258 米的金线。120 Hz 固定步长模拟电机滞后、限幅和偏置，按用时和均方根偏差计分，连续偏离 5 米超过 0.28 秒出局。仅供教学体验，不是实车参数。 |
| 莫比乌斯竞速 | `A/D` 转向、`W/S` 调速、空格冲刺 / 左摇杆、右侧闪电 | [环带](../js/park/orbit.mjs)只铺一次，沿线的左右轴和上下轴在第二圈同时反向。金晶补能，红障打断冲刺，两圈比橙车早到即获胜。 |
| 睡莲回响 | `1–4`、点睡莲或花键 | [水园](../js/park/impressions.mjs)的四朵花和电子琴共用合成音色。每轮在原旋律后加一音，三至八音共六轮。配乐只留低音和弦乐，关闭声音仍可凭亮花接奏。 |
| 麦浪飞书 | `A/D` 横移、`W/S` 升降 / 左摇杆 | 纸飞机自动绕田两圈，二十四道金环按连续命中加分；翅尖拖出的两道纸带沿航迹展开。 |

- [规则](../js/park/challenges.mjs)和[计分板](../js/park/scoreboard.mjs)分开。`lumen-record-` 加挑战名保存本机最佳成绩，竞速取最短时间，其余取最高分，智能车只记录完赛成绩。[时钟、航拍与实验场测试](../tests/park-expansion.test.mjs)覆盖天气过渡、飞行边界和不同帧率下的轨迹。[测试](../tests/challenges.test.mjs)覆盖环带接缝、低帧率下的转向和穿环、暂停、六轮接奏及三次失误。
- `node scripts/build-impressions.mjs` 以短笔触重绘两幅 4096 × 1024 的环景天空。进画后才加载对应天空，重玩不重建场景。

### 星夜列车 · LP 01

从「入画漫游」下方的车票进站，向前走到站牌下按 `E`。如果已经在星夜村庄，跟随顶部的车站方向箭头即可。到千山渡后可以沿台阶步行，也可以直接乘船；保持顺流，穿过河口薄雾即可进入汴河。上岸后沿河走到大天灯旁，乘它回到湖畔。途中可以转头和拍照，载具自动行进时按 `E` 可直接抵达；开启系统「减少动态效果」时会跳过三段自动运镜。自由划船时按 `E` 则是在当前河岸下船。

- [联程路线](../js/park/line.mjs)管理行程时钟、自由转头、换景位置与停靠点。[车站、车厢与隧道](../js/park/railway.mjs)共享轨道坐标，隧道两段金线壁画在换景处对齐。[天灯](../js/park/sky-lantern.mjs)从汴河升空，沿用同一只吊篮回到乐园。它们与导览图的直接跳转互不依赖。
- 顺序搭乘列车、渡船和天灯，不通过导览图另选目的地，回园后打开相机，选择「纪念车票」可下载这一趟的三联画。取景只读游戏画布，跳过行程则取到达画面；票只保留在当前页面内存中，刷新前请保存。切换中英文不会重拍已印制的车票。
- 修改坐标后运行 `node --test tests/line.test.mjs tests/paintings.test.mjs`，再用桌面及触屏模式检查站台、车窗、台阶、桥下、灯市、回程和车票下载。

### 增添一张照片

1. 将原图放入 [photos](../photos/)，在[原图清单](../photos/gallery_code.txt)中另起一行，写入相对于仓库根目录的路径，例如 `photos/IMG_5069.JPG`。路径大小写要与文件一致，不同照片不能共用同一文件名主干。
2. 在[布展清单](../js/exhibition.mjs)的 `hanging` 中按展示顺序登记 `[文件名主干, 分类, 中文展签, 英文展签]`。分类为 `coast`、`city` 或 `life`。首页只取前七幅；第二幅 `IMG_5069` 对应海边日落的取景框转场，替换它时需一并调整转场与[测试](../tests/atlas.test.mjs)。
3. 运行 `npm run build:images` 和 `npm run build:home`。[缩略图脚本](../scripts/build-thumbnails.mjs)按原比例生成 WebP 与 `photos/gallery_manifest.json`。核对首页、完整展厅、分类、双语展签和原图链接，连同原图、缩略图和生成文件一起提交。

展厅的[模板](../scripts/museum.mjs)与[布局](../css/museum.css)由首页和摄影页共用。[展墙交互](../js/museum.mjs)负责取景框、灯光和横向浏览；[摄影页](../js/gallery.mjs)处理独立展厅的筛选等操作。支持触摸、拖动、方向键和近看原图。禁用脚本后仍可横向滚动，点击照片直接打开原图。

## 看懂一幅画怎样变成下一幅

| 场景 | 绘制与交互 |
| --- | --- |
| 星夜、木桥、海浪、藏书廊 | [底画](../scripts/build-overture.mjs)与[叠层](../scripts/overture-markup.mjs)共用 1600 × 960 坐标系。[转场](../js/overture.mjs)让日轮和 27 根金线跨越四幕；[样式](../css/overture.css)控制手机近景与毛玻璃画板。 |
| 莫比乌斯带与赛道 | [曲面几何](../js/mobius-geometry.mjs)同时用于三维模型与[静态投影](../scripts/build-mobius.mjs)。载入前或 WebGL 不可用时显示[回退插画](../assets/mobius.svg)。 |
| 调参与知识库 | [PID 模型](../js/pid-response.mjs)产生曲线和指标，海浪的金线只呼应超调量。[圆形转场](../js/iris-cut.mjs)只连接画面，不传递数据。[知识库演示](../js/knowledge-note.mjs)只在页面内存里增删改一条虚构的问答，不访问阿里云。 |
| 文件夹与爱心 | [滚动进度](../js/story-progress.mjs)考虑标题、调参结果和手机吸顶区域；[一笔画](../js/work-handoff.mjs)从文件夹底边出发，最终落在作品区横线上。 |
| 十幅项目版画 | [展开路径](../js/print-press.mjs)与[滚动定位](../js/print-motion.mjs)让宽屏一次呈现一幅，窄屏按文档顺序展开。九次换景通过 [48 根刻线](../js/print-engraving.mjs)在[纸雕图案](../js/print-emblems.mjs)之间变形。 |
| 山巅与海岸、书页与极光 | [绘图工具](../scripts/print-ink.mjs)和[收尾版画](../scripts/build-atlas.mjs)生成分层底画。[叠层模板](../scripts/atlas-markup.mjs)、[样式](../css/atlas.css)与[运动轨迹](../js/atlas-motion.mjs)接续奖章、海鸥、票根、翻页与纸飞机。 |

### 重绘版画

日常构建直接使用已提交的底画，不需要重绘。修改绘图脚本或图层配准后运行：

```sh
npm run build:prints
npm run build:home
```

- 只重绘十幅项目画和纸纹，可用 `npm run build:prints -- --projects` 代替第一条命令。[项目版画](../scripts/build-prints.mjs)采用 1600 × 800 坐标，主体中心交替位于 x = 1100 和 x = 500，输出 2400 × 1200 像素。
- [摄影展墙](../scripts/build-landscape.mjs)借鉴王希孟《千里江山图》的青绿设色与长卷布局，按展墙重新绘制，并非原作扫描。远山和近岸共用 3840 × 520 画幅，近岸只保留下方 75%。两层沿底边对齐，窄屏裁取局部而不压缩长卷，月轮由 CSS 单独绘制。
- 一并提交有变化的 `assets/overture-*.webp`、`assets/print-*.webp`、`assets/atlas-*.webp`、[图层坐标](../assets/atlas.json)、`assets/scroll-hills.webp` 和 `assets/scroll-bank.webp`。README 的[封面与插图](readme/)独立存放，不参与网站构建。

## 配乐与渲染

**《纸上潮汐》** 的[乐谱](../js/tides.mjs)按两小节一行记录旋律与和声，附点四分音符每分钟 54 拍。[合成器](../js/ensemble.mjs)实时产生音色和混响，不请求录音。[场景调度](../js/soundtrack.mjs)使用音频时钟安排乐句，按阅读位置和乐园场景切换十套配器。首页、摄影展和乐园默认尝试播放；浏览器限制自动播放时，等首次点击、轻触或按键再启动。顶栏音符可以开关配乐，三页共享本机的静音偏好。README 的[星图](readme/tides.svg)用横坐标表示发音时间、纵坐标表示音高，取自乐谱前两行；它只展示旋律，不播放声音。

**三维与静态回退。** [首页逻辑](../js/home.js)和[布局](../css/home.css)负责动效、菜单和弹窗。GSAP、Lenis 和 Three.js 在本地打包。[三维模型](../js/spatial-models.js)是作品概念图，具体实现见各项目详情。[渲染器](../js/spatial-scenes.js)延后加载并共享一个 WebGL 上下文，只为可见场景创建模型，手机端限制分辨率与帧率。离开视口、打开详情或切到后台时停止渲染。

发布前检查宽屏与窄屏、中英文、暂停动效和系统「减少动态效果」。暂停时保留静帧。WebGL 不可用、上下文丢失或三维脚本加载失败时，仍有 [SVG 插画](../scripts/project-art.mjs)和[对应样式](../css/project-art.css)。关闭 JavaScript 后，应能阅读中文页面并通过原生 `details` 展开项目。GitHub Stars 与访问计数加载失败不应影响浏览。
