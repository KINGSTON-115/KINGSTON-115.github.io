[![Charles 个人作品集 · 让想法成为现实。签名的最后一笔伸进星夜，绕成莫比乌斯带。](docs/readme/cover.webp)](https://kingston-115.github.io/?lang=zh)

<p align="center">
  <a href="https://kingston-115.github.io/?lang=zh"><strong>进入网站</strong></a>&ensp;·&ensp;<a href="https://kingston-115.github.io/?lang=en">English</a>&ensp;·&ensp;<a href="#本地预览">本地预览</a>
</p>

我是 **Charles**，写软件，做嵌入式和 AI 应用，也喜欢带着相机去海边。

我把个人简历做成了一个可以动手试的网站。里面展出了十件作品，**第十件就是网站本身**。仔细看它的三维模型，开场的莫比乌斯带会在小小的浏览器窗口里再次展开。

### 01　从赛道到琴键

沿着封面那条线往下走，光点变成小车，赛道中线展开成一条响应曲线。试着把 [PID 仿真](https://kingston-115.github.io/?lang=zh#pid-story)里的 `Kd` 从 `0.2` 拉到 `3.2`，看看超调量怎样从 54% 降到 6%。

下一幕演示的是我给同事做的智能体知识库管理平台。你可以试着改写一条答复，改动只留在浏览器里，不会发往阿里云。

继续下滑，文件夹的底边会绕出一颗心，接上[作品展](https://kingston-115.github.io/?lang=zh#projects)的第一道横线。

[![三幅相连的版画：04 NEXUS 智能时钟、07 北斗水质监测船、09 51 单片机电子琴。金线穿过表盘和水纹，落到琴键上。](docs/readme/works.webp)](https://kingston-115.github.io/?lang=zh#projects)

### 02　光的去处

海鸥从荣誉栏末尾的省略号里飞出来，把视线带到海边。等取景框落稳，画里的晚霞就换成了我拍的《海边暮色》。它挂在[摄影展](https://kingston-115.github.io/gallery.html)的第二个画框里。

[![摄影展「光的去处」：青绿山水长卷前，灯光照亮《云隙》《海边暮色》和《海上的灯》。](docs/readme/exhibition.webp)](https://kingston-115.github.io/gallery.html)

展厅里有 33 张照片。横向拖动画框时，[远山](scripts/build-landscape.mjs)走得比近岸慢。回到首页继续往下，长凳上的票根会变成书签，书页再折成一架纸飞机。

[好文收藏](https://kingston-115.github.io/articles.html?lang=zh)收录中英文博客和长文，点标题就能读到原作。可直接浏览[中文选读](https://kingston-115.github.io/articles.html?lang=zh&read=zh)，或对照阅读[中文 AI 观点](https://kingston-115.github.io/articles.html?lang=zh&read=zh#ideas)与[英文 AI 观点](https://kingston-115.github.io/articles.html?lang=zh&read=en#ideas)。

### 03　纸上潮汐

打开[首页](https://kingston-115.github.io/?lang=zh)，让《纸上潮汐》随画面响起。如果浏览器拦住了前奏，轻触页面即可；顶栏音符可以随时静音。经过第 09 件作品时，留意主旋律下方低了一个八度的方波声：那是给 51 单片机电子琴留的声部。

这首原创配乐有 64 小节，拍号是 6/8。浏览器用 Web Audio 实时合成每个音，配器随画面变化，节拍始终不变。下图的十颗星，按[开头四小节的旋律](js/tides.mjs)依次亮起。

[![《纸上潮汐》Tides on Paper 开篇的十个音：横向间距表示时间，高低表示音高。最后一颗星的尾迹绕向极光中的纸飞机。](docs/readme/tides.svg)](https://kingston-115.github.io/?lang=zh#contact)

### 04　浮光乐园

想走进封面那片星空？点一下首页那张摩天轮夜游票，从[湖畔栈桥](https://kingston-115.github.io/game.html?lang=zh)出发，绕过莫比乌斯带，沿北桥直走就是摄影馆。也可以先去第 04 座岛，把时钟拨到暮色，再坐上摩天轮，看湖面一点点变成金色。

[![浮光乐园：星夜下，栈桥通往花树环抱的莫比乌斯广场，右侧升起一座金色摩天轮。](docs/readme/park.webp)](https://kingston-115.github.io/game.html?lang=zh)

<p align="center">
  <a href="https://kingston-115.github.io/game.html?lang=zh#island-01"><img src="docs/readme/ten-islands.webp" width="276" alt="《十岛来信》封套 · 十颗金星环绕广场，两侧的五线谱穿过夜色"></a>
</p>

**十岛来信　/　Letters from Ten Islands**　十座项目岛，十首[原创器乐曲](js/park/island-scores.mjs)。第一首开头，电钢琴往上跳了一个八度；第十首快结束时，钢琴沿同一段路走回来。

点曲名就能到岛上。按 `E` 或轻触「互动」，试一试下面的动作。曲名右侧的 `▷│` 带你去下一座岛。浏览器如果还在等你，点一下音符就好。

| 岛上的唱片 | 戴上耳机，试着听一听 |
| :--- | :--- |
| [01　过零之后](https://kingston-115.github.io/game.html?lang=zh#island-01) | 调高 Kd，颤音琴的回声逐渐收住。 |
| [02　铜箔间的萤火](https://kingston-115.github.io/game.html?lang=zh#island-02) | 五拍分成三加二，揭开铜箔，中提琴从两排琴齿之间浮出。 |
| [03　云端借阅证](https://kingston-115.github.io/game.html?lang=zh#island-03) | 保存一条知识，给单簧管添一句回答。 |
| [04　第十三扇窗](https://kingston-115.github.io/game.html?lang=zh#island-04) | 把夜拨成白昼，手风琴接过钢片琴的圆舞曲。 |
| [05　借一段上升气流](https://kingston-115.github.io/game.html?lang=zh#island-05) | 竖琴掠过楼顶，长笛越过圆号。 |
| [06　田垄上的切分音](https://kingston-115.github.io/game.html?lang=zh#island-06) | 加快扫描，木鱼在吉他的空拍里穿行。 |
| [07　水下第七盏星](https://kingston-115.github.io/game.html?lang=zh#island-07) | 发一次声呐，等湖两岸各回一声。 |
| [08　经纬之间](https://kingston-115.github.io/game.html?lang=zh#island-08) | 换个颜色，织锦里的筝和箫换一回主次。 |
| [09　空着的第八键](https://kingston-115.github.io/game.html?lang=zh#island-09) | 按下白键，方波让出独奏的位置。 |
| [10　信的背面是天空](https://kingston-115.github.io/game.html?lang=zh#island-10) | 放飞纸飞机，听竖琴从左耳飞到右耳。 |

**[六座桥](https://kingston-115.github.io/game.html?lang=zh#promenade)　→　[十岛水琴](https://kingston-115.github.io/game.html?lang=zh#waterclock)**　朝莫比乌斯环走，脚下的铜星会一颗一颗响起来。试试原路折返，六个音就倒过来唱。每座桥的曲子都不一样，每收集一枚项目星印，水池里也会多亮一盏花灯。

站在池边按 `R`，或轻触「奏响十岛水琴」。听过十二小节的[回音](js/park/water-clock.mjs)，你会认出首页上那颗一笔画的心。想把这一刻寄走，按 `P`。想让莫比乌斯环展开成赛道，按 `E`。

[![十岛水琴实景：两弧金红色水光从花灯之间升起，绕过莫比乌斯环，在星空下合成一颗心。](docs/readme/park-waterclock.webp)](https://kingston-115.github.io/game.html?lang=zh#waterclock)

**[09 · 纸带琴房](https://kingston-115.github.io/game.html?lang=zh#piano-house)　→　[雨声咖啡馆](https://kingston-115.github.io/game.html?lang=zh#raincafe)**　从 51 单片机电子琴右手边的小桥过去，门楣上有一扇音符花窗。按 `E` 坐到[琴前](https://kingston-115.github.io/game.html?lang=zh#pianola)，再按 `R`。试着弹 `1 3 5　6 5　3 2 1`，在第五个音上多停一会儿。左边的方波跟着音高变化，右边的纸带多了八个孔。

[![纸带琴房实景：星夜下的木桥通向一扇音符花窗。琴键按下，屏幕上出现频率、方波和打孔纸带。](docs/readme/park-pianola.webp)](https://kingston-115.github.io/game.html?lang=zh#pianola)

再按 `R` 收卷，按 `C` 去听雨。刚才那段停顿，留声机也记得。窗上七盏小灯一颗颗亮起来，玻璃外是还在转的摩天轮。也可以沿摄影馆门口的[东栈桥](https://kingston-115.github.io/game.html?lang=zh#cafe-pier)走来，坐下，点一下铜喇叭。没带纸带的话，店里备了一首小曲。

[![雨声咖啡馆实景：留声机旁的纸带正在回放，咖啡冒着热气，雨滴后的摩天轮与七盏小灯交相辉映。](docs/readme/park-raincafe.webp)](https://kingston-115.github.io/game.html?lang=zh#raincafe)

手机可以直接轻触白键。窗边按 `R` 换雨、雪或流星，`Q` 起身。最近一条[纸带](js/park/paper-song.mjs)只存于当前浏览器，最多 24 个音，只记键号和间隔，不录音、不上传。

**[借一天给湖](https://kingston-115.github.io/game.html?lang=zh#lakeside)**　清晨五点二十四分，湖面有雾。沿 08、09 号岛之间的木桥走到底，长椅旁边有只三花猫。小火车从山里出来，07 号岛的北斗监测船也出来了。雨停的时候，记得往摩天轮上方看一眼。这里的一天只借你 96 秒，按一下 `E`，就可以多坐一会儿。

[![湖畔长椅实景：早班列车穿过晨雾，三花猫看着一只金蝶在北斗监测船上方画出爱心。](docs/readme/park-lakeside.webp)](https://kingston-115.github.io/game.html?lang=zh#lakeside)

**[被猫借走的下午](https://kingston-115.github.io/game.html?lang=zh#cat)**　长椅下还有一条路。按 `C` 跟三花猫走，草叶一下子长过了头顶。碰一碰水里的花，听风从爪尖溜走。等你来到那台老相机前，记得看一眼镜头里先眨眼的是谁。

[![三花猫的视角：一只金蝶飞过倒映着夕阳的水洼，长椅下的小路通往风铃，脚边还有一团红毛线。](docs/readme/park-cat.webp)](https://kingston-115.github.io/game.html?lang=zh#cat)

**[风与航路](https://kingston-115.github.io/game.html?lang=zh#voyage)**　从 05 号岛借一架无人机，趁天还亮，追上湖面的三只纸鸢。第四颗星没有挂在天上，它在 07 号监测船的桅杆上等你。把航图交给它，换你来掌舵。三份水样采完，抬头看看，刚才走过的那段路，怎么跑到夜空里去了？

[![风与航路实景：共享无人机追着纸鸢飞过金色湖面；接舵北斗监测船后，一头星鲸从列车桥下的月光里跃起。](docs/readme/park-voyage.webp)](https://kingston-115.github.io/game.html?lang=zh#voyage)

`E` 可让风领路，也可以自己驾驶。按 `R` 换到第一视角，`M` 查航迹。等鲸跃出水面再按 `P`，把自己的[北斗航图](docs/readme/park-chart.webp)带回去。橙色是飞过的路，青色是船尾的浪，绕远的那一段也会留下来。

**[第十一座岛 · 灯塔工作室](https://kingston-115.github.io/game.html?lang=zh#studio)**　从 02 和 03 号岛之间的桥走过去。长椅上的三花猫先你一步，已经坐在我的桌上了。让小车跑起来，再按一下 `E`。还记得首页上，那根线是怎么绕出一颗心的吗？

[![灯塔工作室实景：黄铜钟嵌在星夜的拱窗里，桌上放着循迹小车，窗外的电路生出金色枝叶。](docs/readme/park-studio.webp)](https://kingston-115.github.io/game.html?lang=zh#studio)

左边的档案柜装着我给同事做的知识库工具。右边那面墙留给你：在七星湾见过鲸，墙上的样张就会换成你自己的航图。三处都看过后，按 `Q` 回到门边，看看窗外。临走前按 `C`，带一张我的名片吧。

**[灯塔打烊后 · 窗边坐坐](https://kingston-115.github.io/game.html?lang=zh#evening)**　工作台休息了。显示器上只留着我的签名，拱窗上的钟走的是你那里的时间。把手从鼠标上拿开一会儿，连导览图也会悄悄退场。

[![初雪落在灯塔外。茶还冒着热气，三花猫守着一封信。左墙上是我拍的《草地上的猫》。](docs/readme/park-evening.webp)](https://kingston-115.github.io/game.html?lang=zh#evening)

在小屋里按 `R` 坐下，再按一次唤猫。`E` 换一场雨、一场雪，或把星空还给窗户。按 `C` 给下次回来的自己写封信，封好后，茶杯旁就会多一枚火漆印。这封信只保存在当前浏览器的本地存储中，明信片上只看得到信封。`Q` 起身。

**[月牙门](https://kingston-115.github.io/game.html?lang=zh#bedroom)　→　[月灯卧室](https://kingston-115.github.io/game.html?lang=zh#bed)**　从工作台右边绕到窗前，推开小木门，往前走。调暗床头灯，按 `E` 躺下，再按一次拉起星空被。`R` 唤窗台上的三花猫，`C` 换一场雨或雪，`Q` 起床。窗外那趟夜车，不赶也没关系。

[![月灯卧室实景：三花猫守在绣着山海的被子上，玻璃窗外正下着雪。](docs/readme/park-bedroom.webp)](https://kingston-115.github.io/game.html?lang=zh#bed)

**[显示器旁的相框](https://kingston-115.github.io/game.html?lang=zh#promise)　→　[彩虹海](https://kingston-115.github.io/game.html?lang=zh#rainbow)**　桌上那只小风筝，在相框的另一边有一根很长的线。点一下海报，踩着倒影走到桃树下。`R` 坐上秋千，`E` 放一场流星雨，`C` 把线松开，跟着风筝飞一圈。想回家时，按 `Q`，猫还守着显示器。

[![彩虹海实景：风筝和金色飞船之间，一道虹桥越过带环的行星，倒映在星盘码头外的海面。](docs/readme/park-rainbow.webp)](https://kingston-115.github.io/game.html?lang=zh#promise)

[《再飞行》· 抒情器乐版](js/park/again.mjs)　钢琴弹起片头的前奏，接着唱出原本的人声旋律。坐上秋千，弦乐渐轻；跟着风筝升空，大提琴在低一个八度的地方应和。七颗流星，敲的是开头那七个高音。四种配器共用同一条时间线，全部由浏览器实时合成。

**[金色航标　→　国王号](https://kingston-115.github.io/game.html?lang=zh#king)**　舵前那排灯还没亮。沿着码头右边的光走到舱门，按 `E` 登船，或打开 `M` 地图直接上船。`Space` 坐到舵前，`R` / `C` 选择航点，`E` 起航。手机横过来，点同名按钮就好。

[![从国王号的驾驶椅旁望出去：黄铜圆舵、双表盘和升至舷窗上缘的蓝色行星。](docs/readme/park-king.webp)](https://kingston-115.github.io/game.html?lang=zh#king)

地球的弯月、月球桂树、火星商街和赤岩峡谷、马戏团、冰墙迷宫、牛族竞技场。落地后按 `E`，每一站都有一件不同的事可以做。`P` 拍照收进手账，`Q` 回船，再按一次回海边。每到一站，舵前就多亮一盏灯。七盏全亮后，第一次回海边时，记得抬头看。

**三枚航印**　前三站还有一条路。面馆旁，雨刚停，先把巷子两边的灯点亮，再松开线轴。桂树下，循着两股泉水走到第三颗水晶前。火星航务厅里，接通地球和月球，看三条轨道绕着红色行星转起来。

[![三条步行支线实景：雨后灯火里的白纸鸢、桂树根下的蓝色泉窟、悬着星图的火星航务厅。](docs/readme/park-excursions.webp)](https://kingston-115.github.io/game.html?lang=zh#king)

沿着菱形光标走，或者按 `G` / 点上方路标走近，按 `E` 进入或互动。`R` 看全景，`Q` 按原路退出。落地一次后，打开相机 `P`，切到「国王号船票」，就能把已经点亮的航灯和收集的航印一起带走。下次在同一浏览器登船，它们还在。

**[航线图正中的星　→　天王星 · 笛亚的家](https://kingston-115.github.io/game.html?lang=zh#uranus)**　七盏航灯围着的那颗星，什么时候都能去。在国王号上按 `M` 选中它，按 `E` 起航。走过雪桥，门上的星芒分开，爷爷的书桌旁还亮着一盏绿灯。

[![天王星四景：极光下的雪桥、穹顶书房、书桌上的三只相框和窗外的雪流星。](docs/readme/park-uranus.webp)](https://kingston-115.github.io/game.html?lang=zh#uranus)

点一只相框，或按 `E` 在笛亚、同行的两个人和国王号之间慢慢移过视线。`G` 坐到窗边，`E` 看雪流星。`Q` 起身，再按一次回船。喜欢哪一刻，就按 `P` 把它留在手账里。

**[窗边的望远镜　→　星帆](https://kingston-115.github.io/game.html?lang=zh#starglass)**　从门厅按 `R`，或点右窗旁的黄铜望远镜。最亮的三颗星叫「守望」「同行」「远航」。移动目镜，按 `E` 收下星光；也可以直接点星星，或按 `E` 帮你对准。每一颗都能折出船的一角。

[![实机双联画：黄铜目镜里的星帆，以及从三只相框上方升起的同一艘小船。](docs/readme/park-starglass.webp)](https://kingston-115.github.io/game.html?lang=zh#starglass)

收齐后，按 `E` 把星光带回书桌。先看看三只相框。`G` 回到目镜，再按一次可以重玩，已经找到的星星会留在这个浏览器里。

**[乘星帆出航　→　极光夜航](https://kingston-115.github.io/game.html?lang=zh#aurora)**　点一下相框上方的小船，或在书桌前按 `R`。小船会带你穿过书房的窗户，飞过雪城，穿过一座走得很慢的星钟。到云层上面，试着摇一摇船头的铃。

[![极光夜航实机三联画：雪城灯火、星钟之门、云海上游过的星鳐。](docs/readme/park-aurora.webp)](https://kingston-115.github.io/game.html?lang=zh#aurora)

`E` 停船或继续，`G` 跳到下一景，`R` 摇铃，`Q` 回家。到了极光尽头，再按一次 `E`。你在目镜里折过的那艘小船，这次要用整片夜空来折。

**[星帆靠岸　→　听潮屿](https://kingston-115.github.io/game.html?lang=zh#chime-isle)**　星帆座亮起时，按 `R` 下船。回头看，小船还泊在栈桥后面。往前走，穿过花树和风铃亭，另一端就是望鳐台。站在水边按 `G`，听一曲《潮汐》，看音符从湖里升起来。

[![听潮屿实机：花树下的灯桥、五只风铃、星鳐与湖上的音符，最后是书房窗前的玻璃坠。](docs/readme/park-chime-isle.webp)](https://kingston-115.github.io/game.html?lang=zh#chime-isle)

按 `E` 走近风铃。点铃，或用 `1` 至 `5` 弹奏。再按 `E` 开始记录，弹完按 `E` 保存，最多十六个音。试试 `1 2 4　5 4 2　1 3 1`，中间留两次呼吸。

按 `R` 回到窗边。你弹了几个音，窗前就多了几颗玻璃坠。按 `空格`，它们会按你留下的节奏依次亮起。只在这个浏览器里记一段，不用麦克风。

[《再飞行》· 启航变奏](js/park/soaring.mjs)　最初那版 48 小节的旋律留在船上。从舱里到星空，再到落地，鼓刷、电吉他与弦乐随航程进退，乐句一直往下走。到笛亚家时，鼓声停了，弦乐和琴声还在。回到码头，交还给那架钢琴。

<sub>致敬刘北导演的《星游记》第一季与[片头曲《再飞行》](https://tv.cctv.com/2012/01/10/VIDE1362464250883179.shtml)（作曲：格非，原唱：逃跑计划）。本站为非官方器乐改编，未使用原声录音。相框中的纪念海报由站主提供，原作及海报的权利归各自权利人所有。</sub>

**[壁炉旁的旋梯](https://kingston-115.github.io/game.html?lang=zh#hearth)　→　[私人天文台](https://kingston-115.github.io/game.html?lang=zh#loft)**　添一把柴。往右转，等扶手上的小灯排成一圈，按 `E` 沿着书墙上楼。走到最后一级，头顶那片木纹就换成了银河。

[![灯塔小屋实景：壁炉旁的木旋梯向上绕过书架，阁楼穹顶下的黄铜望远镜指向月亮旁的星空。](docs/readme/park-observatory.webp)](https://kingston-115.github.io/game.html?lang=zh#hearth)

对着望远镜按 `E`，转动三次星盘。最后那条星线，你在首页见过。按 `Q` 离开目镜，转过身，看看[阁楼的收藏架](https://kingston-115.github.io/game.html?lang=zh#cabinet)。把视线停在一件小模型上，按 `E` 就能去它的故乡。走完一卷，再回来时，木雕就有了颜色。

**[灯塔夜车 · 日出港](https://kingston-115.github.io/game.html?lang=zh#rouge)**　刚才那列火车又从窗前经过了。这次，坐上去吧。等灯塔从车窗里退去，星夜的旋涡里会浮出一轮橘红的太阳。

[![三声晨钟实拍：同一条栈桥，第一声雾散，第二声惊起水鸟，第三声帆船驶向朝阳。](docs/readme/park-bells.webp)](https://kingston-115.github.io/game.html?lang=zh#rouge)

在栈桥上按 `E`，灯火会领路。走到钟前，把镜头转向想留下的风景，再按一次 `E`。最后一张的快门会晚几秒，等帆升起来。听完三声晨钟，按 `Q` 回灯塔。你记得进门的时候，门楣上挂过画吗？

**[浮光三景](https://kingston-115.github.io/game.html?lang=zh#flight)**　从 05 号岛借一架无人机。正午，垂直看下去，整座乐园像一枚表盘。按 `T` 把指针拨到傍晚，按 `R` 换个机位，等太阳落进摩天轮的辐条之间。第三次按下 `P`，三张照片就会排在一起，印上拍摄时刻、飞行高度和我的签名。

[![在乐园里拍下的三联照：正午的环湖步道、暮色里的摩天轮和星夜下的十座岛。](docs/readme/park-film.webp)](https://kingston-115.github.io/game.html?lang=zh#flight)

**[暮色三联](https://kingston-115.github.io/game.html?lang=zh#lens-dusk)**　摄影馆第 02 幅画框上方亮着一枚金色菱形。走近《海边暮色》，让画框退到身后。等脚下的木栈桥露出来，按 `E` 放飞海鸥。站在原地按 `R`，天空就换成了[蓝调时分](https://kingston-115.github.io/game.html?lang=zh#lens-blue)。再按一次，等[海上的灯](https://kingston-115.github.io/game.html?lang=zh#lens-harbor)亮起来。三个时刻各按一次 `P`，把这一晚带走。按 `Q` 回到画框前，看看自己站在第几幅。

[![从三张摄影作品里拍回来的暮色三联：同一座栈桥上，海鸥掠过晚霞，帆船驶过蓝调天际线，海灯顺着倒影漂向夜色。](docs/readme/park-afterlight.webp)](https://kingston-115.github.io/game.html?lang=zh#lens-dusk)

**入画漫游**　九幅画可以从入口直接选，也可以从展台走进去。02 号岛的电路板通往日出港，04 号岛的时钟通向星夜，05 号岛的无人机飞向富士山，07 号岛的监测船驶入青绿山水，08 号岛的织锦展开成汴河灯市。再往前，09 号岛的琴键浮成一池睡莲，10 号岛的纸飞机落在金色麦田。画里各有三枚金色画印，找到它们，再拍一张明信片，看看落款旁边多了什么。

[![从画里寄回的三张明信片：星夜之上、千山行舟、汴河灯市。](docs/readme/park-atlas.webp)](https://kingston-115.github.io/game.html?lang=zh)

<p align="center">
  <a href="https://kingston-115.github.io/game.html?lang=zh#painting-night"><img src="docs/readme/painted-wind.webp" width="276" alt="《画外来风》封套 · 九扇拱窗从星夜排到晨光，倒影落在五线谱上"></a>
</p>

**画外来风　/　Painted Wind**　从星夜村出发，记住单簧管的头四个音。等你穿过九幅画，走进摄影馆，钢琴还记得它们。

点曲名直接入画，或在「入画漫游」点 **♪ 画外来风**，把地图切换成听曲指南。整套[分谱](js/park/paint-scores.mjs)由浏览器现场演奏。你不必赶上节拍，放灯的时候，筝会自己找到这一刻的和弦。

| 画中九曲与摄影馆尾声 | 可以试试的动作 |
| :--- | :--- |
| [01　星旋未眠](https://kingston-115.github.io/game.html?lang=zh#painting-night) | 起飞。玻璃琴在高处接住单簧管的旋律。 |
| [02　山有回音](https://kingston-115.github.io/game.html?lang=zh#painting-jade) | 乘舟离岸，筝和笙从对岸传过来。 |
| [03　一灯过虹桥](https://kingston-115.github.io/game.html?lang=zh#painting-bian) | 放一盏天灯，听五个音从左向右升起，最后一声交给竹笛。 |
| [04　浪尖的朱印](https://kingston-115.github.io/game.html?lang=zh#painting-fuji) | 朝下一面漆鼓跳。每次落脚都给尺八与日本筝添一记太鼓。 |
| [05　水面以下的花](https://kingston-115.github.io/game.html?lang=zh#painting-garden) | 在桥心停一会儿。中段双簧管向上走时，单簧管向下走。 |
| [06　风把麦浪折了七次](https://kingston-115.github.io/game.html?lang=zh#painting-gold) | 放飞纸飞机。数一数，麦浪把七拍从二、二、三翻成三、二、二。 |
| [07　雪落无声处](https://kingston-115.github.io/game.html?lang=zh#painting-snow) | 抛竿。二胡的声音轻下来，留出听见鱼讯的空隙。 |
| [08　转角有一张空桌](https://kingston-115.github.io/game.html?lang=zh#painting-arles) | 在街上听曼陀林，向东走到广场，听单簧管。 |
| [09　雾港醒来之前](https://kingston-115.github.io/game.html?lang=zh#painting-rouge) | 敲三口钟，给短号依次添上圆号、竖琴和玻璃琴。 |
| [10　底片上的星河](https://kingston-115.github.io/game.html?lang=zh#painting-gallery) | 走进暮色三联中的一张照片，开场的星旋已从九拍换成了四拍。 |

**[江雪](https://kingston-115.github.io/game.html?lang=zh#snow)　→　[阿尔勒之夜](https://kingston-115.github.io/game.html?lang=zh#arles)**　01 号岛还有一种信号，藏在浮漂里。登舟后等它沉下去，按 `E` 提竿。跟着那尾金鱼，就会来到 03 号岛通往的街角。坐到黄篷底下，杯里的咖啡还冒着热气。抬头看，有十二盏小灯在替《街灯小夜曲》数拍子。

<a href="https://kingston-115.github.io/game.html?lang=zh#snow"><img src="assets/journey-snow.webp" width="49%" alt="江雪：一枝红梅探过雪岸，渔舟停在朱砂色的太阳下。"></a> <a href="https://kingston-115.github.io/game.html?lang=zh#arles"><img src="assets/journey-arles.webp" width="49%" alt="阿尔勒之夜：沿露天咖啡座向前，灯光一直铺到远处的钟楼。"></a>

想一路走完，不翻地图？在「入画漫游」里选 **星夜列车**，从麦田走到站台。车窗外的星旋渐渐变成金线勾勒的山。到千山渡，换一叶小舟顺流去汴河，再从灯市乘一盏大天灯回家。回到湖畔，打开相机，里面有一张用这一路的风景印成的纪念车票。

**浪上富岳**　05 号岛还有一条登高的路。起点的浪花停在半空，像北斋刚刚收刀。跟着无人机，踏过五十四面漆鼓。遇见金色羽翼，就借风多飞一程。最后一面鼓上，等日头升起来再按快门。

[![朱色鸟居旁，浪尖与赤富士隔海相望，第一面青海波纹的漆鼓浮在水上。](assets/journey-fuji.webp)](https://kingston-115.github.io/game.html?lang=zh)

**[旅行手账 · 记忆的形状](https://kingston-115.github.io/game.html?lang=zh#journal)**　按 `B`，或在导览图里点「旅行手账」。这十三段短途旅行不必按页码走。喜欢哪一页，就从哪一页开始。

- **摄影卷三**　[城市没有睡着](https://kingston-115.github.io/game.html?lang=zh#metro)。五幅摄影作品成了雨夜街边的灯箱。按 `R` 搭玻璃电梯上天台，按 `E` 飞过屋顶。回到街上，坐高架列车到终点，那扇还亮着的窗通往壁炉边。
- **把手伸进项目里**　在[知识的灯塔](https://kingston-115.github.io/game.html?lang=zh#archive)校订档案，去[电路之森](https://kingston-115.github.io/game.html?lang=zh#copper)接通信号。或者，替[无人机速递](https://kingston-115.github.io/game.html?lang=zh#delivery)送一件货到移动的船上，沿[深蓝航线](https://kingston-115.github.io/game.html?lang=zh#survey)寻找模拟浊度的源头。
- **千山万象**　雾海之上、浮世夜雨、印象黎明、千里江山、月下松林、星辰手稿、神秘的夜航、梦的花园。试着点亮[雨桥](https://kingston-115.github.io/game.html?lang=zh#shower)上的第三盏灯，再往前一步，看雨丝会变成什么。

**[第 34 幅照片](https://kingston-115.github.io/game.html?lang=zh#frame34)**　前面的三十三幅是我拍的。最后这个位置，留给你。

[![从月下松林到摄影馆：旅人拍下白鹿，把它挂在展厅尽头，再把这张照片折成一架飞越摩天轮的纸飞机。](docs/readme/park-xxxiv.webp)](https://kingston-115.github.io/game.html?lang=zh#stag)

在喜欢的地方按 `P`，选「装框」。最新一张会挂进展厅，手账会在当前浏览器里保留最近六张，不上传。点照片可以回到拍摄地；想带走它们，就导出纪念册。临走前，试试「折成纸飞机」。当《纸上潮汐》的第一句重新响起，那只白鹿也会跟着你飞回首页的签名旁。

电脑用 `WASD` 行走、鼠标转头，按 `空格` 跳跃、`E` 互动、`M` 打开地图、`P` 拍明信片。手机横屏，左手推摇杆，右手滑动转向，右下角跳跃。按住可以连跳，踏空会回到最近的落点。想只看风景，在起点选「无人机观景」。

### 05　画里还有一局

[![三款挑战的实景：星环上追逐的两辆车，桥下的四色睡莲，掠过麦田的纸飞机。](docs/readme/park-games.webp)](https://kingston-115.github.io/game.html?lang=zh)

**[电路城 · 智能车实验场](https://kingston-115.github.io/game.html?lang=zh#lab)**　还记得首页那条 PID 曲线吗？现在你坐在小车后面。先选「振荡」，看看它怎样冲过金线，再在第一个弯里切到「平稳」把它救回来。试着自己调三个滑杆，能跑过 750 分吗？

**[莫比乌斯竞速](https://kingston-115.github.io/game.html?lang=zh#orbit)**　第一次冲过方格旗时，太阳换到了另一边。还要再跑一圈，才能回到真正的起点。下一个弯，你会跟着橙车，还是切到外侧去拿那颗金晶？

**[睡莲回响](https://kingston-115.github.io/game.html?lang=zh#garden)**　莫奈的水园里，配乐渐轻。等四朵睡莲奏完，照着刚才亮起的顺序，点一遍水面上的花。每答对一段，旋律就长一个音。

**[麦浪飞书](https://kingston-115.github.io/game.html?lang=zh#gold)**　从梵高《麦田群鸦》的三岔路起飞。纸翼拉出两道白线，穿过二十四道金环，越过柏树林，绕回原来的麦田。

## 本地预览

网站使用原生 HTML、CSS 和 JavaScript 构建，静态页面已随仓库提交。在根目录启动服务器，再打开 [127.0.0.1:4173](http://127.0.0.1:4173/)，无需安装 npm 依赖。

```sh
python -m http.server 4173 --bind 127.0.0.1
```

要修改网站，先用 `npm ci` 安装依赖，修改后运行 `npm run build`。只改首页可用 `npm run build:home`。换照片、重绘版画和运行测试的方法见[维护手册](docs/workshop.md)。

**源码**　[首页](scripts/build-home.mjs) · [模型](js/spatial-models.js) · [转场](js/print-engraving.mjs) · [配乐](js/ensemble.mjs)

**站内**　[好文收藏](https://kingston-115.github.io/articles.html) · [摄影](https://kingston-115.github.io/gallery.html) · [浮光乐园](https://kingston-115.github.io/game.html) · [联系](https://kingston-115.github.io/?lang=zh#contact)
