import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto, QueryDto } from './dto/category.dto';

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
    constructor(private readonly categoryService: CategoryService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new category' })
    @ApiResponse({ status: 201, description: 'Category created successfully.' })
    async create(@Body() createCategoryDto: CreateCategoryDto) {
        const data = await this.categoryService.create(createCategoryDto);
        return { success: true, data };
    }

    @Get()
    @ApiOperation({ summary: 'Get all categories' })
    async findAll(@Query() query: QueryDto) {
        const result = await this.categoryService.findAll(query);
        return { success: true, ...result };
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get category statistics (sub-category count)' })
    async getStats() {
        const data = await this.categoryService.getCategoryStats();
        return { success: true, data };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get category by ID' })
    async findOne(@Param('id') id: string) {
        const data = await this.categoryService.findOne(id);
        return { success: true, data };
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update category' })
    async update(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
        const data = await this.categoryService.update(id, updateCategoryDto);
        return { success: true, data };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete category' })
    async remove(@Param('id') id: string) {
        await this.categoryService.remove(id);
        return { success: true, message: 'Category deleted successfully' };
    }
}
