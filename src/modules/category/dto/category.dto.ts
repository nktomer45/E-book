import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCategoryDto {
    @IsString()
    @IsNotEmpty()
    name: string;
}

export class UpdateCategoryDto {
    @IsString()
    @IsOptional()
    name?: string;
}

export class QueryDto {
    @IsOptional()
    page?: string;

    @IsOptional()
    limit?: string;

    @IsOptional()
    sort?: string;

    @IsOptional()
    order?: 'ASC' | 'DESC';

    @IsOptional()
    search?: string;
}
