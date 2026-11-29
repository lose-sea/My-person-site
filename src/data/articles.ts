export type ArticleCategory = 'c-lang' | 'oc-ios' | 'python';

export interface ArticleItem {
  id: string;
  title: string;
  category: ArticleCategory;
  categoryLabel: string;
  subTag: string;
  date: string;
  readTime: string;
  summary: string;
  url: string;
  featured?: boolean;
}

export const ARTICLE_CATEGORY_META: Record<
  ArticleCategory,
  { label: string; color: string; desc: string }
> = {
  'c-lang': {
    label: 'C 语言 & 数据结构',
    color: '#56c7ff',
    desc: '大一上编程启蒙：内存存储、指针、文件流与链表/树/堆手写实现',
  },
  'oc-ios': {
    label: 'Objective-C & iOS 开发',
    color: '#8b7bff',
    desc: '大一下至大二核心主线：OC 底层原理、UIKit 布局、网络请求与项目总结',
  },
  python: {
    label: 'Python 学习',
    color: '#6ee7b7',
    desc: '面向对象、HTTP 爬虫、正则解析、Socket 与数据可视化实践',
  },
};
