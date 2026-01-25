import { InputType, Field, registerEnumType } from '@nestjs/graphql';
import { IsOptional, IsArray, IsEnum, IsString } from 'class-validator';

export enum InfoSource {
  EMAIL = 'EMAIL',
  GITHUB = 'GITHUB',
  CALENDAR = 'CALENDAR',
  WECHAT = 'WECHAT',
  TWITTER = 'TWITTER',
  NEWS = 'NEWS',
}

export enum ReportType {
  MORNING = 'MORNING', // 早报
  EVENING = 'EVENING', // 日终总结
  REALTIME = 'REALTIME', // 实时过滤
}

registerEnumType(InfoSource, { name: 'InfoSource' });
registerEnumType(ReportType, { name: 'ReportType' });

@InputType()
export class InfoItem {
  @Field(() => InfoSource)
  @IsEnum(InfoSource)
  source: InfoSource;

  @Field()
  @IsString()
  title: string;

  @Field()
  @IsString()
  content: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  sender?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  timestamp?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  link?: string;
}

@InputType()
export class FilterRequestInput {
  @Field(() => [InfoItem])
  @IsArray()
  items: InfoItem[];

  @Field(() => ReportType, { defaultValue: ReportType.REALTIME })
  @IsEnum(ReportType)
  reportType: ReportType;

  @Field({ nullable: true, description: '用户关注的关键词或主题' })
  @IsOptional()
  @IsString()
  userInterests?: string;

  @Field({ nullable: true, description: '用户的身份描述，用于判断相关性' })
  @IsOptional()
  @IsString()
  userContext?: string;
}
