import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SubCategoryService } from './subcategory.service';
import { CreateSubCategoryDto, UpdateSubCategoryDto } from './dto/subcategory.dto';
import { QueryDto } from '../category/dto/category.dto';

@ApiTags('subcategories')
@Controller('subcategories')
export class SubCategoryController {
    constructor(private readonly subCategoryService: SubCategoryService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new sub-category' })
    @ApiResponse({ status: 201, description: 'SubCategory created successfully.' })
    async create(@Body() createSubCategoryDto: CreateSubCategoryDto) {
        const data = await this.subCategoryService.create(createSubCategoryDto);
        return { success: true, data };
    }

    @Get()
    @ApiOperation({ summary: 'Get all sub-categories' })
    async findAll(@Query() query: QueryDto) {
        const result = await this.subCategoryService.findAll(query);
        return { success: true, ...result };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get sub-category by ID' })
    async findOne(@Param('id') id: string) {
        const data = await this.subCategoryService.findOne(id);
        return { success: true, data };
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update sub-category' })
    async update(@Param('id') id: string, @Body() updateSubCategoryDto: UpdateSubCategoryDto) {
        const data = await this.subCategoryService.update(id, updateSubCategoryDto);
        return { success: true, data };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete sub-category' })
    async remove(@Param('id') id: string) {
        await this.subCategoryService.remove(id);
        return { success: true, message: 'SubCategory deleted successfully' };
    }
}
