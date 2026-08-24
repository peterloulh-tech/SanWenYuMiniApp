---
name: 鲑礼直达
description: 深海冷鲜陈列柜中的企业直营三文鱼与礼品卡演示体验
colors:
  stage: "#020c16"
  paper: "#061a2c"
  paper-deep: "#0a2339"
  surface: "#0a2741"
  surface-strong: "#10324f"
  sea: "#031629"
  ink: "#eef4f8"
  ink-soft: "#a8b9c8"
  salmon: "#f45f4b"
  salmon-deep: "#ff705c"
  silver: "#c9d3dc"
  line: "rgba(195, 214, 229, 0.16)"
  focus: "#ff8b77"
typography:
  display:
    fontFamily: "SF Pro Display, Avenir Next, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "clamp(32px, 8.4vw, 36px)"
    fontWeight: 700
    lineHeight: 1.28
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "SF Pro Display, Avenir Next, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "23px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: "SF Pro Display, Avenir Next, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "SF Pro Display, Avenir Next, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  label:
    fontFamily: "SF Pro Display, Avenir Next, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "10px"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.04em"
  giftCardAmount:
    fontFamily: "SF Pro Display, Avenir Next, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "36px / 44px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.045em"
rounded:
  badge: "4px"
  control: "6px"
  card: "8px"
  panel: "9px"
  signature: "12px"
  shell: "26px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "20px"
  2xl: "24px"
  3xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.salmon}"
    textColor: "{colors.sea}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 19px"
    height: "47px"
  button-primary-hover:
    backgroundColor: "{colors.salmon-deep}"
    textColor: "{colors.sea}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 19px"
    height: "47px"
  demo-badge:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.salmon-deep}"
    typography: "{typography.label}"
    rounded: "5px"
    padding: "5px 9px"
    height: "26px"
  product-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "0 0 13px"
    width: "142px"
  gift-card-entry:
    backgroundColor: "{colors.silver}"
    textColor: "{colors.sea}"
    rounded: "{rounded.card}"
    padding: "18px 16px"
    height: "146px"
  bottom-navigation:
    backgroundColor: "{colors.sea}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "7px"
    height: "72px"
---

# Design System: 鲑礼直达

## Overview

**Creative North Star: "深海冷鲜陈列柜"**

这是一套从实际前端实现中提取的从属实施文档，只用于帮助后续页面延续已经落地的视觉系统；`docs/UI_REFERENCE.md` 仍是项目视觉事实的唯一说明入口，本文件不是第二份参考，也不能覆盖其约束或业务事实。

“深海冷鲜陈列柜”把移动端画布处理成一座冷静、可信的深海展柜：近黑蓝承接环境，层叠军蓝划分陈列面，鲑鱼橙只在行动、价格与选中状态上发声。银灰金属礼品卡为礼赠场景引入冷链般的克制光泽，不把界面带向温暖工艺风。

整体气质冷静、可信、鲜明并带有金属冷链感。信息密度适合移动端快速浏览，层级依靠尺度、暗色明度差、细边框和结构性阴影建立；不采用绿色/米色旧界面、暖工艺风、霓虹或多色竞争。

**Key Characteristics:**

- 430px 移动画布在桌面端居中呈现。
- 深海军蓝统领背景与容器，鲑鱼橙是唯一强调色。
- 银灰礼品卡以金属渐变和细密纹理表达可信礼赠质感。
- 图标使用统一、克制的线性描边；状态始终同时依靠文字表达。
- 动效短促且服务于进入与按压反馈，并尊重减少动态效果设置。

## Colors

色彩以深海蓝的窄幅明度层级构成主体，仅由鲑鱼橙提供行动与商业信息的视觉锚点，银灰只服务礼赠与信任质感。

### Primary

- **鲑鱼行动橙：**用于主按钮、活跃导航、价格、选中状态和必要的演示提示；它的稀缺性负责建立明确优先级。
- **明亮鲑鱼橙：**用于悬停、链接与深色表面上的高可见强调，不能扩展成第二套装饰色。

### Neutral

- **深海舞台黑蓝：**桌面画布外部环境，负责让移动端小程序容器清晰浮现。
- **冷鲜纸面蓝：**应用主背景与跨页连续底色。
- **深层纸面蓝：**空状态、汇总和面板等较厚的暗色容器。
- **陈列面蓝：**卡片、输入、操作行与分组容器的默认表面。
- **强化陈列蓝：**悬停或需要更高结构权重的容器表面。
- **近黑海蓝：**高对比文字承托、深色导航及鲑鱼按钮上的墨色文字。
- **冷白正文：**深色界面上的主文本。
- **雾灰正文：**说明、元数据、单位和次级状态。
- **金属银灰：**礼品卡、信任图标和冷链材质提示。
- **冷色细线：**暗色表面之间的边界，不承担主要分隔层级。
- **珊瑚焦点环：**键盘焦点的高可见边界。

### Named Rules

**The Single Salmon Rule.** 鲑鱼橙是唯一强调色，只用于动作、价格、活跃状态和必要提示；任何新颜色都不得与它竞争。

**The Cold Materials Rule.** 大面积表面保持深海蓝或银灰冷材质，不引入绿色、米色、霓虹或暖工艺渐变。

## Typography

**Display Font:** SF Pro Display（后备 Avenir Next、PingFang SC、Microsoft YaHei、sans-serif）

**Body Font:** SF Pro Display（后备 Avenir Next、PingFang SC、Microsoft YaHei、sans-serif）

**Character:** 现代无衬线系统保持小屏阅读快速、可信，依靠紧字距和明显尺度差制造鲜明陈列感。Georgia 只保留给金额和余额等少量大数字陈列，不用于礼赠或详情页标题。

### Hierarchy

- **Display**（700，响应式 32–36px，行高 1.28）：仅用于首页主视觉标题，并按基线固定为三行构图。
- **Headline**（700，23px，行高 1.2）：用于区块标题和一级内容分组。
- **Title**（700，14px，行高 1.3）：用于商品、卡片和列表项目名称。
- **Body**（400，12px，行高 1.65）：用于短说明、规则与功能解释；移动端正文保持紧凑而不压缩行高。
- **Label**（700，10px，行高 1.5）：用于按钮、导航、状态和演示标签；必要时使用轻微字距增强识别。
- **Gift Card Amount**（800，列表 36px / 详情 44px，行高 1）：只用于获批礼品卡卡面上的金额，深海蓝字配轻微银白压印高光，确保鱼纹背景上仍清晰可读。

### Named Rules

**The One Sans Voice Rule.** 叙事文案、标题与交互文字统一使用现代无衬线字体栈，通过字号、字重和字距建立层级；Georgia 仅作为金额数字的窄范围陈列字体。

## Layout

应用以 `min(100%, 430px)` 的单列移动画布为核心。在小于 700px 的视口中画布贴合浏览器宽度；从 700px 起，页面上下各保留 22px 舞台留白，容器使用 26px 外圆角并在桌面端居中。页面最小支持 320px，整页隐藏横向溢出；横向商品轨道允许自身滚动。

主内容通常采用 18–24px 的水平内边距，区块节奏集中在 24–28px，卡片内部多使用 12–20px。固定顶栏高 64px，底部五栏导航高 72px；正文底部必须计入导航与安全区，固定操作条也必须停在导航上方。首页主视觉高约 366px，让品牌栏、摄影、信任栏和商品首屏节奏接近唯一基线。360px 以下压缩顶栏间距、主视觉字级和礼品卡横幅内部列宽，但保留商品、金额、状态与主操作。

**The 430 Canvas Rule.** 新页面必须首先在 430px 画布中成立，再验证 320px 收缩与桌面居中；不得把桌面宽度当作内容扩张空间。

## Elevation & Depth

系统采用“暗色层叠为主、阴影为辅”的混合深度。主画布使用宽而深的环境阴影与外部舞台分离；商品卡、礼品卡、账户快捷区和固定确认面板使用结构性阴影，普通静态分组则优先依赖深海蓝明度差和半透明冷色细边框。

### Shadow Vocabulary

- **舞台环境阴影**（`0 24px 70px rgba(0, 7, 15, 0.46)`）：仅用于桌面端移动画布与背景的分离。
- **卡片结构阴影**（`0 14px 26px rgba(0, 7, 14, 0.20)`）：用于商品卡等可点击陈列单元。
- **礼赠金属阴影**（`0 18px 34px rgba(0, 7, 14, 0.30)`）：用于银灰礼品卡入口及重要礼赠容器。
- **固定面板上浮阴影**（`0 -18px 42px rgba(0, 8, 17, 0.42)`）：只用于从底部升起的确认或固定操作层。

### Named Rules

**The Structural Shadow Rule.** 阴影只表达画布、可点击卡片或固定层的结构关系；普通内容分组用色阶和细边框，不添加装饰性漂浮。

## Shapes

形态以克制的小圆角为主：企业徽标使用 4px，按钮使用 6px，商品与礼品卡入口使用 8px，通用面板常用 9–12px。999px 只用于状态点、数量徽标和短胶囊；26px 只属于桌面端应用外壳。所有礼品卡展示统一等比裁切获批卡面素材中的水平银卡，不旋转，不再嵌套其他卡面。

**The Bounded Radius Rule.** 内容组件默认停留在 4–12px 圆角范围；超大圆角只用于应用外壳，完整胶囊只用于徽标和微状态。

## Components

### Buttons

- **Shape:** 紧凑矩形按钮，轻微圆角（6px），主按钮默认高度 47px，首页主视觉按钮收紧为 44px。
- **Primary:** 鲑鱼行动橙背景配近黑海蓝文字，左右内边距 19px，使用明确完整动词。
- **Hover / Focus:** 悬停切换到明亮鲑鱼橙；按压缩放至 0.98；键盘焦点使用 3px 珊瑚焦点环并外偏移 3px。
- **Secondary / Ghost:** 深海表面或透明背景配冷色细边框；关键次级动作可使用半透明鲑鱼边框和亮鲑鱼文字。

### Chips

- **Style:** “演示数据”是 26px 高的紧凑标签，5px 圆角、鲑鱼描边和极淡鲑鱼底色；企业直营徽标使用 4px 圆角与银灰描边。
- **State:** 标签依靠文字说明，不把颜色当作唯一信息来源；数量徽标才使用完整胶囊。

### Cards / Containers

- **Corner Style:** 商品卡和首页礼品卡入口使用 8px；跨页普通面板使用 9–12px。
- **Background:** 商品卡使用陈列面蓝；首页入口、我的礼品卡和礼品卡详情统一显示获批的“鲑礼直达”银色鱼纹卡面。状态由标签、明度与可操作性表达，不再为每个状态铺设不同整卡底色。
- **Shadow Strategy:** 仅交互陈列或重要礼赠容器使用结构性阴影。
- **Border:** 使用半透明冷色细线；银灰礼品卡使用更明亮的金属边界。
- **Internal Padding:** 首页商品卡正文 12px 左右；通用面板 17–20px；礼品卡入口 22px × 18px。

### Inputs / Fields

- **Style:** 40px 最小高度，8px 圆角，近黑蓝输入底与冷色细边框，正文使用冷白。
- **Focus:** 继承全局 3px 珊瑚焦点环；选中型控件改用鲑鱼描边与极淡鲑鱼底色。
- **Error / Disabled:** 错误使用清晰的珊瑚文字并保留文字解释；禁用状态降低整体不透明度并显示不可操作光标。

### Navigation

顶部品牌栏高 64px，使用半透明近黑海蓝、18px 模糊和底部冷色细线；底部导航固定为五等分、高 72px，默认使用雾灰，活跃项仅切换为明亮鲑鱼橙并增加 16px × 2px 指示条。图标保持 21–23px 的统一线性描边，标签保持 10px。

### Trust Strip

三等分信任条以银灰线性图标、短文本和细分隔线表达企业直营、冷链与模拟物流。它是结构信息，不使用彩色图标或营销徽章堆叠。

### Gift Card Entry

首页礼品卡入口是系统的签名组件：银灰金属渐变承载深蓝文字，实体卡片沿用基线素材已有角度并配结构阴影，右侧箭头维持清晰入口感；CSS 不再额外旋转卡片。礼赠材质必须保持冷、稳、可信，不发展成金色、米色或手作纸张风格。

### Gift Card Collection

我的礼品卡使用四段筛选控件，默认显示未兑入；已兑入、转赠和退卡可单独切换，退卡同时收纳审核中与已退卡/失效。单张列表卡和详情卡面都不放置状态胶囊：列表状态由筛选控件表达并保留在卡片可访问名称中，详情状态由卡面下方的“当前状态”信息行表达。列表和详情金额分别保持 36px / 44px，并统一锚定在“鲑礼直达”品牌字下方；卡号独立锚定右下角，列表卡通往详情的箭头位于右侧中部且不与卡号重叠。列表和详情共用银灰金属卡体，内部转赠次数不属于用户信息层级，不在界面展示。

### Success Dialog

购卡完成使用居中的深海蓝成功弹窗，明确展示“购买成功”、礼品卡金额和一句简短祝福语。弹窗提供继续选购与查看我的礼品卡两个动作，打开时聚焦可关闭按钮，并支持 Escape 关闭。

## Do's and Don'ts

### Do:

- **Do** 让新页面首先在 430px 单列画布上成立，并验证 320px、390px、430px 与桌面居中状态。
- **Do** 用深海蓝色阶、冷色细边框和有限结构阴影建立层级。
- **Do** 把鲑鱼橙留给主操作、价格、选中状态、活跃导航和必要提示。
- **Do** 在金额、状态和演示行为附近保留清晰文字说明。
- **Do** 复用 4–12px 的组件圆角、统一线性图标和短促按压反馈。

### Don't:

- **Don't** 把本文件当作独立视觉基线；视觉冲突时始终回到 `docs/UI_REFERENCE.md`。
- **Don't** 恢复绿色/米色旧界面、暖工艺风、霓虹光效或多色竞争。
- **Don't** 把鲑鱼橙铺成大面积背景或为不同业务随意增加强调色。
- **Don't** 用大胶囊、夸张圆角、装饰性阴影或无意义渐变削弱冷鲜陈列感。
- **Don't** 让图标颜色单独承载状态，也不要混用不同描边风格。
