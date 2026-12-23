// Independent bilingual articles. Long copy stays out of the site-wide UI bundle.
const source = (title, by, publication, url) => ({title, by, publication, url});
const paper = source('RAGAs: Automated Evaluation of Retrieval Augmented Generation', 'Shahul Es, Jithin James, Luis Espinosa Anke, Steven Schockaert', 'EACL · 2024.03', 'https://aclanthology.org/2024.eacl-demo.16/');
const evals = source('Demystifying evals for AI agents', 'Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares, Jiri De Jonghe', 'Anthropic · 2026.01.09', 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents');
const retrieval = source('Introducing Contextual Retrieval', 'Daniel Ford', 'Anthropic · 2024.09.19', 'https://www.anthropic.com/research/contextual-retrieval');
const h = (zh, en) => ({heading:[zh, en]});
const rag = {
  id:'rag-evals', topic:'ai', cover:'print-knowledge', tag:'RAG',
  title:['知识库更新了，智能体就会答对吗？','New document, old answer: testing a RAG pipeline'],
  lead:['从一次报销规则改版出发，用五个问题分清检索、生成和权限的责任。','Five questions about an expense policy separate retrieval misses from generation errors and access violations.'],
  body:[
    ['在智能体知识库管理平台上，同事能提交、修改和删除资料，审核通过后再同步到阿里云。对上传者来说，看到“成功”就可以关掉窗口了。但如果我是来提问的人，我想知道的是：刚刚改过的那句话，现在生效了吗？', 'On the knowledge-base platform, colleagues can submit, edit and remove material, with approved changes synced to Alibaba Cloud. An upload confirmation may be enough to close a tab. A person asking a question needs to know something else: is that edit in effect yet?'],
    h('把一次修改写成一对测试','Turn one edit into a pair of tests'),
    ['假设一份虚构的差旅办法把报销期限从 30 天改成了 15 天。不要只存一对问答。给问题附上提问者的角色、适用日期、允许引用的版本和必须出现的事实。把同一句“出差回来多久内要报销？”分别放到新规生效前后。一个永远回答 15 天的系统，应该只能过一题。','Imagine a fictional travel policy cutting the filing window from 30 days to 15. Record the role, effective date, acceptable document version and required fact alongside each question. Ask “How long do I have to claim expenses?” on both sides of the change. A system that always says 15 days should pass only once.'],
    ['再加一个同义问法、一条已撤销的补贴，以及一个无权查阅额度的访客。前三题各有一份正确依据，后两题不该给出金额。撤销时可以说明条款失效，访客则不应得知受限条目的内容。','Add a paraphrase, a withdrawn allowance and a guest asking about a restricted amount. The first three cases each have one valid source. Neither of the last two should yield an amount. A withdrawal can be explained; a guest must not learn the restricted content.'],
    h('先不调模型，改一改 K','Before changing the model, vary K'),
    ['下面固定五组模拟候选，K 是最多送给模型的片段数。命中率只看有答案的三题；风险按五题中混入过期、撤销或越权证据的题数统计。同一题可以既命中又有风险。','The demo holds five synthetic rankings fixed. K limits how many passages reach the model. Hit rate covers just the three answerable questions. Risk counts any of the five whose context includes an out-of-date, withdrawn or unauthorized passage. One question can count on both sides.'],
    {lab:'retrieval'},
    ['关闭过滤，把 K 调到 3。三题都能找到依据，旧版本和受限资料却也进了上下文。再打开过滤：先按身份和生效时间剔除不合格候选，再截取前 K 条。这里用固定列表说明顺序；实际系统要在受信任的检索层执行访问控制，不能把权限判断交给提示词。','With the filter off, set K to 3. All three valid sources are found, but stale and private material also reaches the context. Turn the filter on: eligibility is checked before taking the first K. These are fixed lists. Enforce access in a trusted retrieval layer, never in the prompt.'],
    h('让失败留下可复查的证据','Keep enough evidence to replay a failure'),
    ['如果检索结果有新版，回答却写着 30 天，就把正确段落单独喂给生成器再跑一次。仍然答错，检查日期推理和单位；这次答对，优先检查混入的旧段落和重排顺序。若连新版都搜不到，先查审核状态、索引版本和同步延迟。','If the current policy was retrieved but the answer says 30 days, rerun generation with only the correct passage. A persistent error points to date reasoning or units. If it clears, inspect stale passages and ranking. If the new version never appeared, start with approval, index revision and sync lag.'],
    ['把审核时间和第一次稳定答对的时间分开记录。固定索引快照、模型版本和提问身份，每次改分块策略就重跑这五题，保留候选版本号和判定原因。只要一次越权就单独阻止发布，不让平均分抵消它。五题适合做冒烟测试，不足以估计线上准确率。','Log approval and first consistent success separately. Pin the index snapshot, model and role. Rerun the five cases after a chunking change and retain version IDs and verdicts. A single access violation blocks release independently of the average. Five cases make a smoke test, not a production accuracy estimate.'],
  ], refs:[paper,retrieval], next:'contextual-retrieval',
};

const mqtt = {
  id:'mqtt-outbox', topic:'software', cover:'print-drone', tag:'MQTT',
  title:['开柜指令发了两次，柜门该开几次？','Two MQTT deliveries, one cabinet command'],
  lead:['沿着一条共享无人机柜指令，找出数据库事务和设备动作之间的空隙。','Follow a drone locker request across the gap between a database transaction and a physical action.'],
  body:[
    ['设想一个超时：手机点了开柜，进度条一直在转。系统此时无法区分两件事：指令没有送到，或者柜子已经执行，只是回执丢了。把超时直接写成“失败”，下一次点击就可能变成第二条有效指令。下面只用模拟柜体推演。','Suppose the app times out after a tap. The command may never have arrived, or the action may have completed and its receipt gone missing. Marking the timeout as a failure can turn a retry into a second command. Use a simulated cabinet for this exercise.'],
    h('给一次意图取一个名字','Give each intent a name'),
    ['为一次操作生成 request_id，在客户端超时重试时复用。服务端按调用者和 request_id 唯一约束，保存目标柜号与操作类型。同一个键、相同内容，返回已有状态；同一个键、不同内容，拒绝复用。真正的新操作才换键。只比较载荷会误伤两次合法的相同请求。','Create one request_id per intent and reuse it on timeout. Make the caller and request_id a unique pair and store the target and operation. For matching content return the previous state. Reject changed content under the same key. Comparing payloads alone would collapse two legitimate identical actions.'],
    h('把两次写入变成一次提交','Commit the intent and its dispatch record together'),
    ['先写订单再发 MQTT，中间宕机会漏发；先发再写，事务回滚后消息却收不回来。下面用 PostgreSQL 演示事务发件箱。只在首次插入命令时生成待发记录。实际接入前仍需认证、授权和业务校验。','A crash between saving an order and publishing to MQTT loses the message. Publishing first cannot undo it on rollback. This PostgreSQL example writes an outbox row only when a new command is inserted. A real service must authenticate, authorize and validate the operation first.'],
    {file:'outbox.sql', code:`CREATE TEMP TABLE commands (
  caller text, request_id text, cabinet text NOT NULL,
  state text NOT NULL, PRIMARY KEY (caller, request_id)
);
CREATE TEMP TABLE outbox (
  caller text, request_id text, cabinet text NOT NULL,
  PRIMARY KEY (caller, request_id)
);

-- Run this transaction twice in the same session.
BEGIN;
WITH fresh AS (
  INSERT INTO commands VALUES ('demo', 'r7', 'A03', 'pending')
  ON CONFLICT (caller, request_id) DO NOTHING
  RETURNING caller, request_id, cabinet
)
INSERT INTO outbox SELECT * FROM fresh;
SELECT cabinet, state FROM commands
 WHERE caller = 'demo' AND request_id = 'r7';
COMMIT;
SELECT count(*) FROM outbox; -- 1`},
    ['第二次只重跑 BEGIN 到 COMMIT。把第二次的 A03 改成 A04，查询仍返回 A03。这正是应用层必须比较目标、报冲突而不是一律返回成功的原因。例子只含一种操作，因此省去了操作列。','On the second run repeat only BEGIN through COMMIT. Change A03 to A04: the query still returns A03. The application must compare the returned target and report a conflict, not unconditional success. This schema models one operation, so it omits the operation column.'],
    h('最后一厘米不在数据库里','The last centimetre is outside the database'),
    ['投递进程发出消息后、标记已发送前也会崩溃。MQTT QoS 1 允许重复交付；即便换成 QoS 2，协议确认也不是门磁回执。让模拟设备按指令标识持久记录处理中与已完成，重复收到时回传已有结果。','A dispatcher can also crash between publish and marking a row sent. MQTT QoS 1 allows redelivery. Even QoS 2 acknowledgement is not a door sensor reading. Have the simulator persist in-progress and completed states by command ID and return existing results for duplicates.'],
    ['最后故意在动作完成、结果尚未落盘的瞬间断电。重启只能看到“处理中”，此时要进入待核对状态，根据可靠的设备事件或人工确认收敛，不要盲目重放。验收时分别数待发记录、投递次数和物理动作；只有最后一项对应用户关心的结果。','Finally, simulate power loss after actuation but before the result is durable. On restart, an in-progress record means reconciliation is pending. Use reliable device events or manual confirmation, not blind replay. Count outbox rows, deliveries and actions separately. Only the last measures what the user cares about.'],
  ],refs:[
    source('Making retries safe with idempotent APIs','Malcolm Featonby', 'Amazon Builders’ Library','https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/'),
    source('Transactional outbox pattern','AWS','Prescriptive Guidance','https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html'),
    source('MQTT Version 3.1.1 · §4.3','OASIS','2014.10.29','https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html'),
    source('INSERT · ON CONFLICT','PostgreSQL','Version 17','https://www.postgresql.org/docs/17/sql-insert.html'),
  ],next:'dds',
};

const mailbox = {
  id:'freertos-mailbox', topic:'embedded', cover:'print-clock', tag:'FreeRTOS',
  title:['时钟慢了半拍，给队列加长有用吗？','When a longer queue makes the clock slower'],
  lead:['为 Nexus 时钟拆开两条消息通道：一条只要最新状态，一条不能漏掉事件。','Separate live display state from events that must survive a slow frame on the Nexus clock.'],
  body:[
    ['Nexus 时钟把界面、网络和音频分给不同的 FreeRTOS 任务。设想网络任务每 50 ms 推送一次播放进度，界面任务每 100 ms 只取一条。播放已经暂停，屏幕却还在勤勤恳恳地重放过去。','Nexus separates UI, networking and audio into FreeRTOS tasks. Imagine progress updates arriving every 50 ms while the UI consumes one every 100 ms. Playback stops, yet the display diligently replays the past.'],
    h('先算一秒钟的欠账','Count one second of backlog'),
    ['理想匀速下每秒进 20 条、出 10 条，净积压 10 条。加到 40 个槽位，也只能撑约 4 秒。此后要么丢消息，要么阻塞生产者。盯着队列有没有满，还不如记录屏幕上那条数据已经多老。','At steady rates, 20 arrivals minus 10 departures add 10 queued items per second. Forty slots buy about four seconds before dropping items or blocking the producer. Measure the age of the sample on screen, not just whether the queue filled.'],
    h('播放进度是一张照片','Progress is a snapshot'),
    ['让网络任务一次发布完整快照，界面任务每帧最多读一次。这里用长度为 1 的队列和 xQueueOverwrite；传入的是小结构体的地址，队列按值复制。若字段是指针，复制的只是地址，仍然要管理它指向的内存。','Publish a complete snapshot and read at most once per frame. Use xQueueOverwrite on a queue of length one. The small struct is copied by value. If a field is a pointer, only the pointer is copied; the pointed-to memory still needs an owner.'],
    {file:'progress.c',code:`#include "FreeRTOS.h"
#include "queue.h"
#include "task.h"
#include <stdint.h>

typedef struct {
    uint32_t position_ms;
    TickType_t captured;
} Frame;
static QueueHandle_t latest;

// Call once before starting either task. Check for pdPASS.
BaseType_t init_frames(void) {
    latest = xQueueCreate(1, sizeof(Frame));
    return latest ? pdPASS : pdFAIL;
}
void publish_frame(uint32_t ms) {
    Frame f = {ms, xTaskGetTickCount()};
    xQueueOverwrite(latest, &f);
}
BaseType_t poll_frame(Frame *out) {
    return xQueueReceive(latest, out, 0);
}`},
    ['只在初始化成功后启动生产者和消费者。以上函数用于任务上下文，界面仅在 poll_frame 返回 pdPASS 时更新，否则保留上一帧。年龄用同一时钟的当前 tick 减 captured，按无符号 TickType_t 处理回绕，前提是间隔短于一次完整回绕。','Start both tasks only after successful initialization. This is task-context code. Redraw only on pdPASS from poll_frame; otherwise retain the previous frame. Compute age as the unsigned TickType_t difference from captured on the same clock, assuming less than one full counter wrap.'],
    h('按下暂停是一个事件','A pause press is an event'),
    ['按键、确认和告警要另走有界 FIFO，明确满队列时等待多久、失败怎样提示。尤其不要把“切换暂停”与“当前已暂停”混为一谈：前者连按两次应回到原状，后者重复两次还是暂停。','Give presses, confirmations and alarms a bounded FIFO with an explicit wait budget and overflow indication. Two pause toggles cancel each other. Two snapshots saying “paused” still mean paused.'],
    ['做一次对照：人为让界面停顿 300 ms，同时产生六帧进度和两次按键。恢复后检查最新帧的序号、两次按键的顺序和处理结果。把测试再跑一次，这次故意填满事件队列，确认错误没有悄悄消失。','Pause the UI for 300 ms while generating six progress frames and two button presses. Check the newest frame, the order of both events and their effects. Repeat with a deliberately full event queue and verify the failure is visible.'],
  ],refs:[source('xQueueOverwrite','FreeRTOS','Kernel API','https://www.freertos.org/Documentation/02-Kernel/04-API-references/06-Queues/11-xQueueOverwrite'),source('queue.h · xQueueCreate / xQueueReceive','FreeRTOS','Kernel V11.1.0','https://cdn.jsdelivr.net/gh/FreeRTOS/FreeRTOS-Kernel@V11.1.0/include/queue.h')],next:'pid',
};

const pid = {
  id:'pid', topic:'embedded', cover:'print-ship', tag:'PID · C', original:'2024.08.12',
  title:['增量式 PID，采样周期藏在哪里？','Where did the sample period go in incremental PID?'],
  lead:['把旧代码里省略的单位补回来，再拖动一条响应曲线，看看微分增益的代价。','Restore the missing units in a C snippet, then explore the cost of more derivative gain.'],
  body:[
    ['同一段增量式 PID 从 10 ms 定时器搬到 5 ms 定时器，三个系数一个没改。控制效果会一样吗？如果代码里只有 Ki × e 而没有时间，首先要查清 Ki 表示连续增益，还是已经乘过采样周期的离散系数。','Move an incremental PID from a 10 ms timer to a 5 ms timer, leaving the coefficients unchanged. If the integrator reads Ki × e, first ask whether Ki is a continuous gain or already includes the sample period.'],
    h('把时间写回差分式','Put time back in the difference equation'),
    ['设 e 为目标减测量值，y 为测量值，T 为固定采样周期（秒）。对测量值做微分，避免设定值阶跃直接踢动微分项。用矩形积分和后向差分，把相邻两次输出相减，得到三个增量。','Let e be target minus measurement, y the measurement and T the fixed period in seconds. Differentiate the measurement to avoid setpoint kick. Subtract consecutive outputs using rectangle integration and backward differences.'],
    {formula:'ΔP = Kp · (eₙ − eₙ₋₁)\nΔI = Ki · T · eₙ\nΔD = −Kd · (yₙ − 2yₙ₋₁ + yₙ₋₂) / T'},
    ['例如连续 Ki = 2、Kd = 0.04。T 从 0.01 变到 0.005，离散积分系数从 0.02 减到 0.01，微分系数的绝对值从 4 增到 8。已经离散化的参数不能再乘除一次 T。','For continuous Ki = 2 and Kd = 0.04, changing T from 0.01 to 0.005 changes the integral coefficient from 0.02 to 0.01 and the derivative magnitude from 4 to 8. Do not rescale gains that have already been discretized for the chosen interval.'],
    h('先用一条曲线检查直觉','Check your intuition on a step response'),
    ['这是首页同一组归一化仿真：y″ + 0.8y′ + y = u，单位阶跃，Kp = 9、Ki = 2，步长 5 ms。它直接使用模型速度，未设输出限幅，并非下方 C 代码的实测结果。调节时间取最后一次离开 ±2% 误差带后的下一采样点，观察窗为 12 秒。','This is the home page simulation: y″ + 0.8y′ + y = u, unit step, Kp = 9, Ki = 2, step size 5 ms. It uses model velocity directly with no saturation, not measurements from the C code below. Settling is the sample after the last excursion beyond ±2% in a 12-second window.'],
    {lab:'pid'},
    ['从 0.2 拖到 3.2，超调从约 54% 降到 6.2%。继续到 7，超调比 3.2 更小，调节时间却从约 1.83 秒拖到了 7.77 秒。只给自动调参器一个“峰值越小越好”的目标，它就可能选中你不想要的慢响应。','Drag from 0.2 to 3.2. Overshoot falls from about 54% to 6.2%. At 7, overshoot is even lower than at 3.2, yet settling stretches from about 1.83 s to 7.77 s. A tuner rewarded only for reducing the peak may choose a slow response.'],
    h('把限幅后的输出记到下一拍','Carry the clamped output into the next step'),
    ['以下是固定周期的教学例子。用 PID p = {0} 初始化，若接管已有输出，先把 p.u 置为当前有效值。首次调用只对齐历史量，不制造虚假的微分脉冲。把累加结果限幅后再保存，避免内部输出在饱和时继续无限积累。','This teaching example assumes a fixed period. Initialize PID p = {0}, seeding p.u with the applied output when taking over. The first call aligns history without a spurious derivative pulse. Store the clamped result so the output accumulator cannot grow without bound during saturation.'],
    {file:'incremental_pid.c',code:`typedef struct {
    float u, e1, y1, y2;
    int ready;
} PID;

// Finite inputs, fixed T > 0 (seconds), lo <= hi.
float step(PID *p, float ref, float y, float T,
           float kp, float ki, float kd, float lo, float hi) {
    float e = ref - y;
    if (p->ready) {
        p->u += kp * (e - p->e1) + ki * T * e
              - kd * (y - 2 * p->y1 + p->y2) / T;
    } else {
        p->y1 = y;
        p->ready = 1;
    }
    p->u = p->u < lo ? lo : (p->u > hi ? hi : p->u);
    p->e1 = e;
    p->y2 = p->y1;
    p->y1 = y;
    return p->u;
}`},
    ['用固定测量值、目标阶跃和长时间饱和后反向三个用例开始。若存在噪声、采样抖动、执行器死区或速率限制，仍需微分滤波、时序检查与实际输出跟踪。这段代码留在仿真台上。','Test a constant measurement, a setpoint step and reversal after sustained saturation. Noise, jitter, deadbands and slew limits call for derivative filtering, timing checks and applied-output tracking. Keep this snippet on the simulation bench.'],
  ],refs:[source('Anti-Windup Control Using PID Controller Block','MathWorks','Simulink','https://www.mathworks.com/help/simulink/slref/anti-windup-control-using-a-pid-controller.html')],next:'ddr',
};

const lora = {
  id:'lora', topic:'ai', cover:'print-culture', tag:'LoRA', original:'2024.12.05',
  title:['一块织锦，别让它同时当教材和考题','One brocade cannot be both textbook and test'],
  lead:['重看非遗纹样的 LoRA 微调：清洗、标注，以及一次按实物分组的对照实验。','Revisit LoRA for textile motifs with cleaner labels and a split by physical object.'],
  body:[
    ['同一块织锦，正面一张、斜拍一张、局部再裁四张。按文件名随机分组，很容易把同一朵花的左半边放进训练集，右半边拿来验收。模型生成了一朵相似的花，究竟说明它学会了纹样，还是记住了这一张照片？','A front view, an angled photo and four crops of one textile can put the left half of a flower in training and the right half in validation. If a model makes a similar flower, did it learn the motif or remember a photograph?'],
    h('先分组，再裁图','Split before cropping'),
    ['给每件实物一个 object_id。裁切、旋转、调色的衍生图继承这个编号。先按编号切分再做增强，检查三个集合的编号交集为空。若同一图样在多件实物上反复出现，还得按纹样家族再做一次更严格的留出。两种切法回答的问题不同。','Give each object an object_id that survives cropping, rotation and color correction. Split by ID before augmentation and assert that train, validation and test IDs are disjoint. If objects repeat a pattern, try a separate holdout by motif family. These splits answer different questions.'],
    ['例如有 12 件实物、每件 6 张照片。按 8 / 2 / 2 件切分，得到 48 / 12 / 12 张。最后 12 张看似不少，实际只有两个独立实物。汇报结果时，把这两个数字都写出来。','With 12 objects photographed six times each, an 8 / 2 / 2 object split yields 48 / 12 / 12 photos. Those last 12 images represent only two independent objects. Report both numbers.'],
    h('把自动标签当成铅笔稿','Treat machine labels as pencil marks'),
    ['沿用 Stable Diffusion 和 LoRA 的路线。清掉重复与失焦样本，把现代背景和水印单独标记。DeepDanbooru 的初稿逐张核对，按主体、色彩、构图三个字段统一词表。看不准寓意时只描述可见结构，别把推断写成文化事实。','Keep the Stable Diffusion and LoRA setup. Remove duplicates and blurred frames and flag modern backgrounds and watermarks. Review DeepDanbooru drafts against a shared vocabulary for motif, color and composition. Describe visible structures instead of guessing cultural meaning.'],
    h('让两轮训练只差一件事','Change one thing between runs'),
    ['A 组用自动初稿，B 组用人工校正标签。固定底模、rank、学习率、训练步数与种子。各用同一批提示词和噪声种子生成，打乱左右位置，分别评构图完整性、文字服从度和近似复刻风险。不要在换标签的同时把 rank 也加倍。','Train A with automatic tags and B with corrected captions. Pin the base, rank, learning rate, steps and seed. Generate with paired prompts and noise seeds, randomize left and right, and score composition, prompt adherence and near-copy risk separately. Do not double rank while changing labels.'],
    ['加一道反例：要求保持菱形边框，但改用训练集中少见的底色。若花纹和底色总是一起回来，说明还需要检查两者在数据中是不是绑得太紧。用验证集选版本，冻结方案后才打开测试集。','Try a counterexample: keep a diamond border but ask for a rare background color. If the original color always comes back with the motif, inspect their co-occurrence. Select on validation and open the test set only after freezing the recipe.'],
  ],refs:[source('LoRA: Low-Rank Adaptation of Large Language Models','Edward J. Hu et al.','arXiv · 2021.06.17','https://arxiv.org/abs/2106.09685'),source('Cross-validation: evaluating estimator performance · GroupKFold','scikit-learn developers','User Guide §3.1','https://scikit-learn.org/stable/modules/cross_validation.html')],next:'rag-evals',
};

// These are pointers to the originals, not translations or mirrors.
const guide = (id, topic, cover, tag, ref, title, lead, insight, exercise, next) => ({
  id, topic, cover, tag, title, lead, guide:true, refs:[ref], next,
  body:[h('读原文时，留意这里','What to look for'),insight,h('合上文章，试一试','Try it yourself'),exercise],
});
const agentTests = guide('agent-evals','ai','overture-valley','Agents',evals,
  ['三次里答对一次，和连续答对三次','One win in three tries, or three wins in a row?'],
  ['一对看似相近的评估指标，为什么会给同一个智能体完全不同的评价？','Two deceptively similar metrics can tell opposite stories about the same agent.'],
  ['从 pass@k 和 pass^k 那一节读起。前者关心 k 次里至少一次成功，后者要求每次都成功。写代码有单元测试挑结果时，前者有用；自动改知识库时，用户不会替系统挑出哪一次改对了。再回看文中对执行轨迹与最终状态的区分：一句“操作成功”不是判分依据。','Start with pass@k versus pass^k. One asks for at least one success; the other requires every trial to pass. A test suite can select a good code candidate. A user cannot select which live edit already happened. Revisit the distinction between a transcript and the actual outcome.'],
  ['假设每次独立且成功率都为 80%，试三次，至少一次成功的概率为 1 − 0.2³ = 99.2%，全部成功却只有 0.8³ = 51.2%。换成自己的任务，先定义可检查的最终状态，再从同一初始快照重复执行。共享缓存与相同错误会破坏独立假设，真实结果要按轮次统计。','Under independent trials with an 80% success chance, three tries give 1 − 0.2³ = 99.2% for any success but 0.8³ = 51.2% for all three. Define a checkable final state and restore a snapshot before each run. Shared caches and correlated errors break independence; report observed groups of trials.'], 'building-agents');
const context = guide('contextual-retrieval','ai','overture-archive','RAG',retrieval,
  ['被切下来的段落，还记得自己属于哪一页吗？','What does a passage forget when it is cut out?'],
  ['“同比增长 3%”缺了公司、季度和指标。补哪几个字，能让它再被找到？','“Up 3% year over year” has lost its company, quarter and metric. What should go back?'],
  ['留意处理顺序。文章介绍在建立索引之前，为片段补上与整篇文档相关的短上下文，再分别用于向量检索和 BM25 关键词检索。这个位置很重要：如果在生成答案时才补充信息，系统可能早已把正确片段排除在外。','Watch where the intervention happens. The authors enrich each passage with brief document context before embedding and BM25 indexing. Adding the same information only at answer time cannot recover a passage that never made the shortlist.'],
  ['选十个容易撞名的章节，比较原文、手工附上文档名与章节名、模型生成上下文三个索引。固定问题和 K，逐条记首个正确命中的位置与索引成本。把生成的前缀单独存放，用户查看依据时仍指向原文，避免把前缀里的猜测当事实。','Take ten ambiguous sections. Compare raw chunks, title-and-section prefixes, and model-written context. Fix questions and K. Record first relevant rank and indexing cost. Store generated prefixes separately so citations point back to source text rather than guesses.'], 'ragas');
const agents = guide('building-agents','ai','overture-circuit','Agents',
  source('Building effective agents','Erik S., Barry Zhang','Anthropic · 2024.12.19','https://www.anthropic.com/research/building-effective-agents'),
  ['一条工作流，什么时候才需要智能体？','When does a workflow need an agent?'],
  ['从知识库审核流程里挑出真正需要模型判断的那一步。','Find the one step in a document review workflow that really needs judgment.'],
  ['作者把由代码规定路径的工作流，与模型自己决定下一步的智能体分开讨论。建议对照读路由和编排者两节：前者在已知路径里分流，后者先根据输入拆出尚未确定的子任务。判断依据是任务的不确定性，不是调用模型的次数。','Compare routing with orchestrator-workers. Routing chooses among known paths. An orchestrator discovers subtasks from the input. The useful distinction is who determines the path, not how many model calls appear in a trace.'],
  ['画出上传、格式检查、重复检测、摘要、人工审核和发布。用颜色标出可撤销的步骤。先允许模型只提出摘要和重复候选，保留确定性的权限检查。若尝试让它自行规划查证过程，为工具调用设置上限，并比较多花的时间究竟纠正了几处错漏。','Sketch upload, validation, deduplication, summary, approval and publishing. Mark reversible steps. Let the model propose summaries and duplicates; keep permissions deterministic. If it plans its own checks, cap calls and count errors fixed per extra minute.'], 'mqtt-outbox');
const ragas = guide('ragas','ai','atlas-book','Evaluation',paper,
  ['有引用的答案，也可能答非所问','A sourced answer can still miss the question'],
  ['读 RAGAs 论文，拆开证据是否相关、回答是否忠实、问题是否被回答。','Read RAGAs through three lenses: context relevance, faithfulness and answer relevance.'],
  ['论文试图在没有逐题人工标准答案时评估 RAG。先读三个维度的定义，再读人类判断对照。问“报销截止日是哪天”，回答却忠实复述了发票抬头要求，这时支持度和答题相关性就分道扬镳。','The paper explores evaluation without hand-written reference answers. Read the definitions alongside the human comparison. Asked about a filing deadline, a model could accurately quote the invoice heading rules. Faithfulness and relevance would diverge.'],
  ['固定问题与证据，分别写一条正确回答、一条忠实但跑题的回答、一条切题但捏造日期的回答。先人工排序，再交给评估器。把分歧最大的样本留下做回归，不要把模型裁判当成业务真值。','Fix one question and passage. Write a correct reply, a faithful tangent and an on-topic invented date. Rank them yourself before using an evaluator. Keep disagreements as regression cases rather than treating the judge as ground truth.'], 'agent-evals');
const int8 = guide('int8','ai','print-signal','LLM.int8()',
  source('LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale','Tim Dettmers, Mike Lewis, Younes Belkada, Luke Zettlemoyer','NeurIPS · 2022','https://arxiv.org/abs/2208.07339'),
  ['模型量化，为什么要留下那一点高精度？','Why leave a sliver of high precision in an 8-bit model?'],
  ['从异常特征看混合精度，再算一笔部署时容易漏掉的显存账。','Follow outliers into mixed precision and separate weight storage from peak memory.'],
  ['看论文如何把少量异常特征维度分离出来，以较高精度做乘法，其余走向量级量化。如果一个特别大的值主导了缩放范围，许多小值就会挤在一起。论文在特定模型与任务上的表现，不能推成任意设备都没有精度或速度损失。','Look for the split between outlier feature dimensions handled at higher precision and vector-wise quantization elsewhere. An extreme value can set the scale so that many small values round together. Results on the tested models are not universal guarantees of accuracy or speed.'],
  ['先按十进制估算：十亿个参数，纯 16 位权重约 2 GB，纯 8 位约 1 GB。然后固定模型、批量和输入长度，分开记录权重加载、首个 token 和长输出时的显存峰值。把缩放因子、缓存和临时张量也算进部署预算。','One billion dense weights occupy about 2 GB at 16 bits or 1 GB at 8 bits in decimal units. Fix the model, batch and prompt length. Record peaks during load, first token and long generation. Budget for scales, caches and intermediate tensors too.'], 'lora');
const dds = guide('dds','software','overture-resonance','ROS 2',
  source('DDS tuning information','ROS 2 Documentation','Humble','https://docs.ros.org/en/humble/How-To-Guides/DDS-tuning.html'),
  ['ROS 2 的消息卡住了，先查哪一层？','Where to look when ROS 2 messages stall'],
  ['从一帧大消息的分片开始，区分可靠交付和及时送达。','Start with a fragmented frame and separate reliable delivery from timely delivery.'],
  ['先读跨厂商的 Linux 网络案例。大 UDP 数据报被拆成多个 IP 分片后，缺一片就可能让其余分片占着重组缓冲区等待。缓冲压力和中间件重传可能同时出现。指南里的参数来自特定环境，不是所有机器都该套用的默认值。','Start with the cross-vendor Linux example. A missing IP fragment can leave the rest of a UDP datagram in a reassembly buffer. Buffer pressure and middleware retries may coexist. The guide describes specific environments, not universal defaults.'],
  ['用模拟发布端发送带序号的消息，保持发送频率不变，先改大小，再单独改 QoS。分别记录丢帧率和接收间隔的第 95 百分位数。实时预览和不能漏的指令应分开评判。','Send numbered synthetic messages at a fixed rate. Vary size, then QoS separately. Record both loss and the 95th percentile of arrival gaps. Judge live previews and essential commands separately.'], 'freertos-mailbox');
const ddr = guide('ddr','embedded','print-pcb','DDR3 / DDR4',
  source('Fly-by Topology for DDR3 and DDR4 Memory: Routing Guidelines','Zachariah Peterson','Altium · 2018.12.07','https://resources.altium.com/p/fly-topology-routing-ddr3-and-ddr4-memory'),
  ['从一张走线图读懂 Fly-by 拓扑','Reading a fly-by routing diagram'],
  ['旧藏一篇：沿着时钟线走一遍，理解为什么芯片看到的边沿有先后。','From the archive: trace a clock edge and see why chips observe it at different times.'],
  ['先把时钟、地址和命令线与数据、选通线分开看。比较分支式与沿途依次经过器件的主干。后者减少部分支路的同时，也引入到达时间差。再去读写入校准那一段，就知道它在补偿什么。','Distinguish clock, address and command routing from data and strobes. Compare a branching tree to a trunk passing successive devices. Fewer stubs can also mean different arrival times. Revisit write leveling with that trade-off in mind.'],
  ['在纸上画两个器件，分别标出时钟和各自数据选通的到达时刻。只移动第二个器件，圈出改变的时间差。这个练习用于读图，具体布局仍以控制器和存储器厂商的约束为准。','Draw two devices and label clock and local strobe arrival times. Move only the second device and circle the changed delays. This is a diagram exercise; follow the actual controller and memory constraints for layout.'], 'int8');

export const entries = [rag, mqtt, mailbox, agentTests, pid, context, lora, agents, ragas, int8, dds, ddr];
