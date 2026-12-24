export type ProjectCategory = 'flagship' | 'ios-demo' | 'learning';

export interface ProjectScreenshot {
  src: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  category: ProjectCategory;
  period: string;
  status: string;
  iconGradient: string;
  iconSymbol: string;
  featured?: boolean;
  description: string;
  highlights: string[];
  techStack: string[];
  repoUrl?: string;
  noteUrl?: string;
  screenshots?: ProjectScreenshot[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'spotify-clone',
    name: 'Spotify_Clone · 高还原度 iOS 音乐社交播放器',
    shortName: 'Spotify_Clone',
    tagline: 'Objective-C + UIKit 纯代码 + Go 社交后端：音乐播放、播客有声书与一起听全栈实践',
    category: 'flagship',
    period: '2026.11 — 2026.12',
    status: '核心代表作',
    iconGradient: 'from-emerald-400 via-green-500 to-teal-600',
    iconSymbol: '♫',
    featured: true,
    description:
      '融合早期两代音乐播放器探索并彻底重构的旗舰 iOS 工程：客户端采用 Objective-C + 纯代码 Masonry 打造高还原 Spotify 原生深色界面与四栏架构，打通真实在线曲库、LRC 滚动歌词、离线断点下载、播客与有声书订阅、个人收听统计图表及楼层评论；服务端配套轻量 Go + SQLite + WebSocket 后端，落地好友动态、实时私信与毫秒级同步一起听歌房间，并沉淀 10 份完整架构与源码学习文档。',
    highlights: [
      '四层工程架构（MVC + Service + Manager + Database）：51+ 组核心源码、100% 纯代码 Masonry 布局、UICollectionViewCompositionalLayout 复杂首页与左缘跟手侧滑抽屉',
      'AVPlayer 完整播控与离线链路：后台/锁屏播控、LRC 二分同步歌词、防拖动回弹与 loadToken 防竞态，支持断点续传离线下载、引用计数清理与断网离线优先播放',
      'WCDB.objc 10 表多账号隔离：Objective-C++ (.mm) 隔离封装 + 独立串行队列零主线程阻塞，支持随机盐 SHA-256 鉴权、游客态恢复及个人收听统计可视化',
      'Go + WebSocket 社交与播客生态：配套独立 Go 后端实现 JWT 鉴权、好友/实时私信与同步一起听房间，同时拓展播客与有声书频道浏览、订阅与分集播放',
    ],
    techStack: ['Objective-C', 'UIKit / Masonry', 'AVPlayer', 'WCDB.objc', 'Go / WebSocket', 'AFNetworking', 'YYModel', 'SDWebImage'],
    repoUrl: 'https://github.com/lose-sea/Spotify_Clone',
    noteUrl: 'https://github.com/lose-sea/Spotify_Clone/tree/main/Docs',
    screenshots: [
      { src: '/projects/mymusic/home.jpg', caption: '深色首页 · 真实曲库与精选推荐卡片' },
      { src: '/projects/mymusic/player.jpg', caption: '全屏播放页 · 进度防回弹与远程播控' },
      { src: '/projects/mymusic/lyrics.jpg', caption: 'LRC 滚动歌词 · 二分同步高亮与点行跳播' },
      { src: '/projects/mymusic/social.jpg', caption: '社交模块 · 好友动态与实时私信' },
      { src: '/projects/mymusic/listen-room.jpg', caption: '一起听房间 · Go + WebSocket 同步播控' },
      { src: '/projects/mymusic/home-light.jpg', caption: '界面预览 · 多态语义配色与卡片布局' },
    ],
  },
  {
    id: 'ios-share',
    name: '3G Share · 校园创意分享社区',
    shortName: '3G Share',
    tagline: '实验室经典考核项目：多 Tab 社区与交互闭环',
    category: 'ios-demo',
    period: '2026.05 — 2026.06',
    status: '已完成',
    iconGradient: 'from-sky-400 via-blue-500 to-indigo-600',
    iconSymbol: '✦',
    featured: true,
    description:
      '仿写经典设计分享 App 的完整 UIKit 练习项目，涵盖登录注册（键盘避让）、无限自动轮播图、文章分类与点赞收藏状态同步、UISearchController 实时搜索、相册多选发帖及私信互动，系统实践了多界面正向/反向传值与数据驱动 Cell。',
    highlights: [
      '监听 UIKeyboardWillShow/Hide 通知实现丝滑表单上移与收起',
      'UIScrollView + NSTimer + UIPageControl 实现无缝无限轮播与拖拽防抖',
      '封装数据驱动 Model，解决 UITableView Cell 复用导致的点赞与选中状态错乱',
    ],
    techStack: ['Objective-C', 'UIKit', 'Masonry', 'UISearchController', 'Delegate', 'Notification'],
    repoUrl: 'https://github.com/lose-sea/iOS_Demo',
    noteUrl: '/notes/ios-share-summary',
  },
  {
    id: 'weather-forecast',
    name: 'WeatherForecast · 原生风格天气预报',
    shortName: '天气预报',
    tagline: '第一次完整打通真实网络 API 与 MVC 分层',
    category: 'ios-demo',
    period: '2026.06 — 2026.07',
    status: '已完成',
    iconGradient: 'from-amber-400 via-orange-500 to-sky-500',
    iconSymbol: '☀',
    featured: true,
    description:
      '仿照 iOS 原生天气预报打造的联网应用，接入 Open-Meteo 地理编码与气象 API：先按城市名解析经纬度，再拉取实时天气、小时预报与多日趋势；支持城市搜索、收藏夹管理及多城市横向分页滑动浏览。',
    highlights: [
      '串行联动 Geocoding + Forecast 双接口，手写 JSON 解析与模型映射',
      '重构纠正早期 MVC 误区，将网络请求、数据模型与视图渲染彻底解耦',
      '支持城市搜索建议、收藏去重和滑动切换多城市天气卡片',
    ],
    techStack: ['Objective-C', 'NSURLSession', 'Open-Meteo API', 'MVC', 'UIScrollView'],
    repoUrl: 'https://github.com/lose-sea/iOS_Demo',
    noteUrl: '/notes/ios-networking',
  },
  {
    id: 'netease-music-demo',
    name: 'Netease Music UI · 网易云首页与侧滑抽屉',
    shortName: '网易云 UI',
    tagline: '嵌套列表翻页吸附 + 三层架构侧边抽屉',
    category: 'ios-demo',
    period: '2026.06',
    status: '已完成',
    iconGradient: 'from-rose-500 via-red-500 to-pink-600',
    iconSymbol: '♪',
    featured: true,
    description:
      '针对复杂混合列表与抽屉动效的专项攻坚项目：在 UITableView 内部嵌套多组横向 UICollectionView 实现每日推荐卡片，并自定义滚动停靠算法与支持黑夜模式切换的三层结构侧滑抽屉。',
    highlights: [
      '通过 scrollViewWillEndDragging:targetContentOffset 实现每次翻页精准停靠完整 Cell',
      '攻克 UITableView 嵌套多个 UICollectionView 的数据源标识与复用冲突',
      '总结三层抽屉架构（底层内容 + 中层半透明遮罩 + 顶层抽屉），形成高阅读技术博客',
    ],
    techStack: ['Objective-C', 'UITableView', 'UICollectionView', 'Masonry', 'UIView Animation'],
    repoUrl: 'https://github.com/lose-sea/iOS_Demo',
    noteUrl: '/notes/ios-drawer',
  },
  {
    id: 'zara-calculator',
    name: 'Zara 时尚商城 & 原生计算器仿写',
    shortName: 'Zara & 计算器',
    tagline: 'UIKit 布局启蒙：多 Tab 导航、轮播与表达式求值',
    category: 'ios-demo',
    period: '2026.04 — 2026.05',
    status: '已完成',
    iconGradient: 'from-violet-500 via-purple-500 to-fuchsia-600',
    iconSymbol: '⌘',
    featured: true,
    description:
      '大一下入门 UIKit 后的首批完整界面实践：Zara 仿写涵盖首页轮播、商品分类搜索、购物车与个人页；计算器仿写 iOS 原生圆键栅格布局，底层以双栈中缀转后缀算法处理多步四则运算与边界异常。',
    highlights: [
      'Zara 多 TabBar + NavigationController 页面架构与个人信息修改回传',
      '计算器纯代码 Masonry 等比网格布局与大数/除零边界状态保护',
    ],
    techStack: ['Objective-C', 'UIKit', 'UITabBarController', 'Masonry', '栈表达式求值'],
    repoUrl: 'https://github.com/lose-sea/iOS_Demo',
  },
  {
    id: 'oc-swift-labs',
    name: 'OC / Swift / Python / C 系统学习代码库',
    shortName: '学习代码库',
    tagline: '记录从大一 C 语言到 OC 进阶、Python 与 Swift 的每一步代码',
    category: 'learning',
    period: '2025.09 — 至今',
    status: '长期维护',
    iconGradient: 'from-cyan-400 via-blue-500 to-violet-600',
    iconSymbol: '</>',
    description:
      '由 objectiveC_learning_code、iOS_Demo、leetcode、C-learning、c-language-leraning 与 note 组成的开源成长档案：从 C 语言学生管理系统、算法题解、40+ UIKit 专项实验，到 Python、Swift、SQL 与 3G 实验室周报笔记沉淀。',
    highlights: [
      'objectiveC_learning_code：覆盖 OC 基础、40+ UI 控件、Block/KVO/GCD/RunLoop/Runtime/WCDB',
      'note 知识库：集中归档 Swift、Python、C/C++、OC/iOS、SQL、Git 与 3G 实验室周报笔记',
      'iOS_Demo：收录 3G Share、天气预报、网易云 UI、Zara 与计算器等完整 UIKit 仿写工程',
      'C-learning / c-language-leraning / leetcode：记录 C 语言课设与链表/树/堆/排序手写刷题',
    ],
    techStack: ['Objective-C', 'Swift', 'C / C++', 'Python', 'Markdown'],
    repoUrl: 'https://github.com/lose-sea/objectiveC_learning_code',
    noteUrl: 'https://github.com/lose-sea/note',
  },
];
