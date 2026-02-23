import { IsString, IsNotEmpty, IsOptional, IsArray, IsMongoId, ArrayMinSize } from 'class-validator';

export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsArray()
    @IsMongoId({ each: true })
    @ArrayMinSize(1)
    categoryIds: string[];

    @IsArray()
    @IsMongoId({ each: true })
    @ArrayMinSize(1)
    subcategoryIds: string[];
}

export class UpdateCourseDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsArray()
    @IsMongoId({ each: true })
    @IsOptional()
    categoryIds?: string[];

    @IsArray()
    @IsMongoId({ each: true })
    @IsOptional()
    subcategoryIds?: string[];
}
