import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';

export enum Priority {
  HIGH = 'HIGH', // 需要立即行动
  MEDIUM = 'MEDIUM', // 今天处理
  LOW = 'LOW', // 可以稍后看
  IGNORE = 'IGNORE', // 可以忽略
}

export enum Category {
  ACTION_REQUIRED = 'ACTION_REQUIRED', // 需要你行动
  FYI = 'FYI', // 仅供参考
  MEETING = 'MEETING', // 会议相关
  CODE_REVIEW = 'CODE_REVIEW', // 代码审查
  ISSUE = 'ISSUE', // Issue/Bug
  NOTIFICATION = 'NOTIFICATION', // 通知提醒
  SOCIAL = 'SOCIAL', // 社交信息
  NEWS = 'NEWS', // 新闻资讯
}

registerEnumType(Priority, { name: 'Priority' });
registerEnumType(Category, { name: 'Category' });

@ObjectType()
export class FilteredItem {
  @Field()
  id: string;

  @Field()
  source: string;

  @Field()
  title: string;

  @Field()
  summary: string; // 一句话总结

  @Field(() => Category)
  category: Category;

  @Field(() => Priority)
  priority: Priority;

  @Field()
  actionRequired: boolean;

  @Field({ nullable: true })
  suggestedAction?: string; // 建议的行动

  @Field({ nullable: true })
  link?: string;

  @Field({ nullable: true })
  timestamp?: string;
}

@ObjectType()
export class DailySummary {
  @Field()
  date: string;

  @Field()
  totalItems: number;

  @Field()
  actionRequiredCount: number;

  @Field()
  overallSummary: string; // 今日总结

  @Field(() => [String])
  topPriorities: string[]; // 最重要的几件事

  @Field(() => [String])
  canIgnore: string[]; // 可以忽略的信息类型
}

@ObjectType()
export class FetchSourceResult {
  @Field(() => Int)
  count: number;

  @Field({ nullable: true })
  error?: string;
}

@ObjectType()
export class FetchSummary {
  @Field(() => FetchSourceResult, { nullable: true })
  github?: FetchSourceResult;

  @Field(() => FetchSourceResult, { nullable: true })
  calendar?: FetchSourceResult;

  @Field(() => Int)
  totalFetched: number;

  @Field()
  fetchedAt: string;
}

@ObjectType()
export class FilterResponse {
  @Field()
  success: boolean;

  @Field(() => [FilteredItem], { nullable: true })
  actionItems?: FilteredItem[]; // 需要行动的事项

  @Field(() => [FilteredItem], { nullable: true })
  informationItems?: FilteredItem[]; // 仅供参考的信息

  @Field(() => DailySummary, { nullable: true })
  dailySummary?: DailySummary;

  @Field(() => FetchSummary, { nullable: true })
  fetchSummary?: FetchSummary; // 自动抓取的统计信息

  @Field({ nullable: true })
  error?: string;

  @Field({ nullable: true })
  message?: string;
}
