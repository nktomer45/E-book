import { IsString, IsNotEmpty, IsOptional, IsMongoId } from 'class-validator';

export class CreateSubCategoryDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsMongoId()
    @IsNotEmpty()
    categoryId: string;
}

export class UpdateSubCategoryDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsMongoId()
    @IsOptional()
    categoryId?: string;
}
