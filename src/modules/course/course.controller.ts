import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CourseService } from './course.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { QueryDto } from '../category/dto/category.dto';

@ApiTags('courses')
@Controller('courses')
export class CourseController {
    constructor(private readonly courseService: CourseService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new course' })
    @ApiResponse({ status: 201, description: 'Course created successfully.' })
    async create(@Body() createCourseDto: CreateCourseDto) {
        const data = await this.courseService.create(createCourseDto);
        return { success: true, data };
    }

    @Get()
    @ApiOperation({ summary: 'Get all courses' })
    async findAll(@Query() query: QueryDto) {
        const result = await this.courseService.findAll(query);
        return { success: true, ...result };
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get course by ID' })
    async findOne(@Param('id') id: string) {
        const data = await this.courseService.findOne(id);
        return { success: true, data };
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update course' })
    async update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
        const data = await this.courseService.update(id, updateCourseDto);
        return { success: true, data };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete course' })
    async remove(@Param('id') id: string) {
        await this.courseService.remove(id);
        return { success: true, message: 'Course deleted successfully' };
    }
}
