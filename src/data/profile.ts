export interface KnowledgeCapsule {
  id: string;
  topic: string;
  question: string;
  tag: 'Objective-C' | 'UIKit' | 'C 语言' | 'iOS 工程';
  summary: string;
  keyPoints: string[];
  codeSnippet: string;
  noteUrl: string;
}

export const SITE_PROFILE = {
  brand: 'lose_sea',
  brandSub: "iOS Lab & Serendipity",
  displayName: 'lose_sea',
  tagline: '有点慢热，有点安静，正在练习喜欢自己。',
  heroScriptTitle: 'Serendipity of lose_sea',
  heroHeadline: "Hi, I'm lose_sea.",
  heroSubtitle: '大二 iOS 开发者 · 3G 移动应用开发实验室成员',
  heroIntro:
    '大一从 C 语言敲下第一行代码起步，加入学校移动应用开发实验室，在 Objective-C、UIKit、Swift 与 Python 的交汇处持续探索。这里是我的学习路线图、项目展厅，也是安放日常灵感的数字自留地。',
  sidePoetry: '在终端写下第一行代码，也在星海里雕琢每一帧界面',
  avatarUrl: '/images/avatar.jpg',
  location: {
    city: "Xi'an, China",
    cityCn: '中国 · 陕西西安',
    campusHint: '长安 · 移动应用开发实验室',
    coords: '34.15° N, 108.90° E',
  },
  identity: {
    grade: '大二 · 计科 25 级',
    lab: '3G 移动应用开发实验室 · iOS 组',
    focus: ['Objective-C', 'UIKit', 'Swift', 'C / C++', 'Python'],
    motto: 'Always learning, always building.',
    startedCodingDate: '2025-09-19',
    siteFoundedDate: '2026-08-13',
  },
  socials: {
    github: 'https://github.com/lose-sea',
    csdn: 'https://blog.csdn.net/for_ever_love__?type=lately',
    qzone: 'https://user.qzone.qq.com/2031938936/infocenter',
    noteRepo: 'https://github.com/lose-sea/note',
    ocRepo: 'https://github.com/lose-sea/objectiveC_learning_code',
    iosDemoRepo: 'https://github.com/lose-sea/iOS_Demo',
  },
  contact: {
    // 公开联系邮箱与 QQ
    email: '2031938936@qq.com',
    qq: '2031938936',
    // 如将 PDF 简历放到 public/resume.pdf，改为 '/resume.pdf' 即可直接下载
    resumePdfUrl: '',
    githubIssuesUrl: 'https://github.com/lose-sea/My-person-site/issues/new',
    openToInternship: true,
    internshipTarget: 'iOS 客户端开发实习（Objective-C / Swift / UIKit）',
  },
  // 评论区 Giscus 配置（访问 https://giscus.app/zh-CN 获取 repoId 与 categoryId 后填入即可启用）
  giscus: {
    repo: 'lose-sea/My-person-site',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
  },
  about: {
    bioParagraphs: [
      '我是 lose_sea，西安高校计算机科学与技术专业 25 级本科生，现为学校 3G 移动应用开发实验室 iOS 组成员。',
      '从大一上敲下第一行 C 语言、啃完链表/树/堆与内存存储，到通过实验室考核进入 iOS 组深耕 Objective-C 与 UIKit，再到独立架构并落地全栈音乐社交播放器 Spotify_Clone（Objective-C 客户端 + Go 实时社交后端）——我习惯用「真实项目 + 技术复盘笔记」把每个知识盲区踩实。',
      '目前正在系统推进 Swift 现代语法、并发模型与 SwiftUI，并持续打磨客户端工程架构、音视频播控与本地持久化能力。',
    ],
    education: {
      school: '西安某高校 · 计算机科学与技术（2025 — 2029）',
      role: '3G 移动应用开发实验室 · iOS 组成员',
      location: '中国 · 陕西西安',
      highlights: [
        '大一上完成 C 语言与经典数据结构手写实现，坚持输出每周技术复盘周报',
        '大一下系统掌握 Objective-C 底层原理（Runtime / MRC / Block）与 UIKit 纯代码布局',
        '大二主攻完整 iOS 应用架构（MVC + Service + Manager + Database）、AVPlayer 播控链、WCDB 持久化与 Go/WebSocket 端云联调，同步进阶 Swift',
      ],
    },
    skillGroups: [
      {
        title: 'iOS 客户端核心',
        color: '#8b7bff',
        items: ['Objective-C', 'UIKit 纯代码', 'Swift（进阶中）', 'Masonry / AutoLayout', 'AVFoundation / AVPlayer', 'Core Animation'],
      },
      {
        title: '工程架构与数据层',
        color: '#34d399',
        items: ['MVC + Service + Manager + DB', 'WCDB (SQLite)', 'GCD 多线程并发', 'AFNetworking / URLSession', 'YYModel / SDWebImage', 'CocoaPods'],
      },
      {
        title: '计算机基础与语言',
        color: '#56c7ff',
        items: ['C 语言与指针内存', '数据结构与算法', 'Runtime / objc_msgSend', '内存管理 MRC / ARC', 'HTTP / Socket 网络编程'],
      },
      {
        title: '后端、Python 与开发工具',
        color: '#fbbf24',
        items: ['Go / WebSocket（社交后端）', 'Python 爬虫与可视化', 'Xcode / Instruments', 'Git & GitHub Actions', 'Astro / TypeScript（建站）'],
      },
    ],
  },
  stats: {
    codingDaysLabel: '编程旅程起点',
    codingStart: '2025.09',
    iosProjectsCount: 6,
    weeklyReportsCount: 40,
    githubReposCount: 10,
  },
};

export const KNOWLEDGE_CAPSULES: KnowledgeCapsule[] = [
  {
    id: 'oc-msg-send',
    topic: 'Runtime · objc_msgSend',
    question: 'OC 方法调用的底层本质是什么？',
    tag: 'Objective-C',
    summary:
      'Objective-C 的方法调用在编译期都会被转化为 objc_msgSend(receiver, selector, ...) 消息发送，运行时沿着 isa 指针与类方法缓存逐层查找 IMP。',
    keyPoints: [
      '实例对象通过 isa 找到类对象（查实例方法），类对象通过 isa 找到元类（查类方法）',
      '优先检索 cache_t 哈希缓存表，未命中再查找方法列表与 superclass 继承链',
      '若均未找到，依次进入动态方法解析 → 快速转发 → 完整消息转发三道补救机制',
    ],
    codeSnippet: `// [person sayHello] 编译后等价于：
((void (*)(id, SEL))objc_msgSend)(person, @selector(sayHello));`,
    noteUrl: '/notes/oc-msgsend',
  },
  {
    id: 'drawer-alpha',
    topic: 'UIKit 踩坑 · 抽屉视图事件穿透',
    question: '为什么 alpha <= 0.01 时 UIView 无法响应点击？',
    tag: 'UIKit',
    summary:
      '在仿写网易云与 Spotify 抽屉视图时发现：UIKit 的 hitTest:withEvent: 会主动跳过 hidden == YES、userInteractionEnabled == NO 或 alpha <= 0.01 的视图。',
    keyPoints: [
      '抽屉视图应采用「主内容层 → 半透明遮罩层 → 侧边抽屉层」三层兄弟视图结构',
      '切忌用 presentViewController 强行弹抽屉，动画期间 Masonry 约束变更需配合 layoutIfNeeded',
      '关闭抽屉时同步将 maskView.userInteractionEnabled = NO 并保持透明遮罩状态一致',
    ],
    codeSnippet: `[self.menuView mas_remakeConstraints:^(MASConstraintMaker *make) {
    make.top.bottom.equalTo(self.view);
    make.right.equalTo(self.view.mas_left);
    make.width.mas_equalTo(self.menuWidth);
}];
[UIView animateWithDuration:0.28 animations:^{
    self.maskView.alpha = 0;
    [self.view layoutIfNeeded];
}];`,
    noteUrl: '/notes/ios-drawer',
  },
  {
    id: 'wcdb-thread',
    topic: 'iOS 工程 · WCDB 零主线程阻塞',
    question: '音乐播放器中 WCDB 持久化如何做到不卡顿？',
    tag: 'iOS 工程',
    summary:
      '在 Spotify_Clone 中，所有数据库写入和批量查询统一收敛至独立串行 GCD 队列，数据库只存相对路径与歌曲元数据，不存二进制音频和过期 URL，并通过引用计数安全清理多账号共享音频文件。',
    keyPoints: [
      '独占串行队列 com.spotifyclone.wcdb.serial 顺序落盘，结果通过 dispatch_async 回到主线程',
      'WCDB 宏依赖 Objective-C++，全部封装在 Database/*.mm 内，对外暴露纯 OC 头文件',
      '下载歌曲仅保存沙盒相对路径，规避 App 重启后容器 UUID 变化导致的路径失效',
    ],
    codeSnippet: `dispatch_async(self.dbSerialQueue, ^{
    BOOL ok = [self.database insertOrReplaceObject:song intoTable:kTableSongs];
    dispatch_async(dispatch_get_main_queue(), ^{
        if (completion) completion(ok);
    });
});`,
    noteUrl: '/projects#spotify-clone',
  },
  {
    id: 'c-endianness',
    topic: 'C 语言底层 · 大小端字节序',
    question: '如何在 C 语言中判断当前机器是大端还是小端存储？',
    tag: 'C 语言',
    summary:
      '大一上第一次写周报时的硬核记忆：多字节整数在内存中按字节拆分存放，小端序将低位字节放在低地址，利用整型指针强转 char* 取首字节即可秒判。',
    keyPoints: [
      '小端存储（Little-Endian）：低位字节存低地址（Apple Silicon / x86 常见）',
      '大端存储（Big-Endian）：高位字节存低地址（网络字节序采用大端）',
      '整型补码、浮点 IEEE-754 符号/指数/尾数位共同决定了内存中的真实字节排布',
    ],
    codeSnippet: `int check_endian(void) {
    int x = 1; // 0x00000001
    return *(char *)&x; // 返回 1 为小端，0 为大端
}`,
    noteUrl: '/notes/c-memory',
  },
  {
    id: 'carousel-loop',
    topic: 'UIKit 实战 · 无限轮播联动',
    question: 'UIScrollView 如何无缝实现无限轮播与 PageControl 联动？',
    tag: 'UIKit',
    summary:
      '在 Zara 与 3G Share 仿写中，通过在首尾额外拼接最后一张和第一张图（N+2 页），滚动到边界占位页时无动画瞬间重置 contentOffset 实现视觉无缝循环。',
    keyPoints: [
      '页面排布为 [Last, 1, 2, ..., N, First]，初始偏移量落在索引 1',
      '用户开始拖拽 scrollViewWillBeginDragging 时暂停 NSTimer，避免手势与定时器打架',
      '减速结束 scrollViewDidEndDecelerating 时校正偏移并恢复定时器，同步更新 currentPage',
    ],
    codeSnippet: `if (page == 0) {
    [scrollView setContentOffset:CGPointMake(w * count, 0) animated:NO];
} else if (page == count + 1) {
    [scrollView setContentOffset:CGPointMake(w, 0) animated:NO];
}`,
    noteUrl: '/notes/ios-carousel',
  },
];
