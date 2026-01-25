import { InputType, Field, Float, registerEnumType } from '@nestjs/graphql';
import {
  IsOptional,
  IsArray,
  IsEnum,
  IsString,
  IsNumber,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

// 商品类别
export enum ProductCategory {
  PHONE = 'PHONE', // 手机
  LAPTOP = 'LAPTOP', // 笔记本电脑
  TABLET = 'TABLET', // 平板
  HEADPHONE = 'HEADPHONE', // 耳机
  TV = 'TV', // 电视
  CAMERA = 'CAMERA', // 相机
  APPLIANCE = 'APPLIANCE', // 家电
  OTHER = 'OTHER', // 其他
}

registerEnumType(ProductCategory, { name: 'ProductCategory' });

// 单个商品/选项信息
@InputType()
export class ProductOption {
  @Field({ description: '商品名称/型号' })
  @IsString()
  name: string;

  @Field(() => Float, { description: '价格（元）' })
  @IsNumber()
  @Min(0)
  price: number;

  @Field({ nullable: true, description: '购买平台（如：京东、淘宝、拼多多）' })
  @IsOptional()
  @IsString()
  platform?: string;

  @Field({ nullable: true, description: '商品链接' })
  @IsOptional()
  @IsString()
  link?: string;

  @Field(() => [String], { nullable: true, description: '主要参数/卖点' })
  @IsOptional()
  @IsArray()
  specs?: string[];

  @Field({ nullable: true, description: '其他备注信息' })
  @IsOptional()
  @IsString()
  notes?: string;
}

// 用户偏好
@InputType()
export class UserPreference {
  @Field(() => [String], { nullable: true, description: '最看重的因素（如：续航、性能、外观、轻薄）' })
  @IsOptional()
  @IsArray()
  priorities?: string[];

  @Field(() => [String], { nullable: true, description: '不太在意的因素' })
  @IsOptional()
  @IsArray()
  notImportant?: string[];

  @Field({ nullable: true, description: '主要使用场景（如：办公、游戏、追剧）' })
  @IsOptional()
  @IsString()
  useCase?: string;

  @Field({ nullable: true, description: '品牌偏好' })
  @IsOptional()
  @IsString()
  brandPreference?: string;

  @Field({ nullable: true, description: '其他特殊需求' })
  @IsOptional()
  @IsString()
  specialNeeds?: string;
}

// 消费决策请求
@InputType()
export class ConsumeDecisionInput {
  @Field({ description: '想买什么（如：手机、笔记本电脑、耳机）' })
  @IsString()
  productType: string;

  @Field(() => ProductCategory, { nullable: true, defaultValue: ProductCategory.OTHER })
  @IsOptional()
  @IsEnum(ProductCategory)
  category?: ProductCategory;

  @Field(() => Float, { description: '预算（元）' })
  @IsNumber()
  @Min(0)
  budget: number;

  @Field(() => Float, { nullable: true, description: '预算浮动范围（元），默认预算的10%' })
  @IsOptional()
  @IsNumber()
  budgetFlexibility?: number;

  @Field(() => [ProductOption], { nullable: true, description: '已经在考虑的选项（可选）' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductOption)
  options?: ProductOption[];

  @Field(() => UserPreference, { nullable: true, description: '个人偏好' })
  @IsOptional()
  @ValidateNested()
  @Type(() => UserPreference)
  preference?: UserPreference;

  @Field({ nullable: true, description: '补充说明（自由描述你的需求）' })
  @IsOptional()
  @IsString()
  additionalInfo?: string;
}
