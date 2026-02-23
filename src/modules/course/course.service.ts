import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { Course, CourseDocument } from './course.schema';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { QueryDto } from '../category/dto/category.dto';
import { Category, CategoryDocument } from '../category/category.schema';
import { SubCategory, SubCategoryDocument } from '../subcategory/subcategory.schema';

@Injectable()
export class CourseService {
    constructor(
        @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
        @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
        @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategoryDocument>,
        @InjectConnection() private readonly connection: Connection,
    ) { }

    async create(createCourseDto: CreateCourseDto): Promise<Course> {
        const session = await this.connection.startSession();
        session.startTransaction();
        try {
            const { categoryIds, subcategoryIds } = createCourseDto;

            // 1. Validate all Categories exist and are not deleted
            const categories = await this.categoryModel.find({
                _id: { $in: categoryIds },
                isDeleted: false,
            }).session(session);

            if (categories.length !== categoryIds.length) {
                throw new BadRequestException('One or more Categories are invalid or deleted');
            }

            // 2. Validate all SubCategories exist and are not deleted
            const subcategories = await this.subCategoryModel.find({
                _id: { $in: subcategoryIds },
                isDeleted: false,
            }).session(session);

            if (subcategories.length !== subcategoryIds.length) {
                throw new BadRequestException('One or more SubCategories are invalid or deleted');
            }

            // 3. (Important validation check) All selected SubCategories must belong to the Categories chosen for the Course
            for (const sub of subcategories) {
                if (!categoryIds.includes(sub.categoryId.toString())) {
                    throw new BadRequestException(`SubCategory ${sub.name} does not belong to any of the selected categories`);
                }
            }

            const course = new this.courseModel(createCourseDto);
            const savedCourse = await course.save({ session });

            await session.commitTransaction();
            return savedCourse;
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    async findAll(query: QueryDto) {
        const { page = '1', limit = '10', sort = 'createdAt', order = 'DESC', search } = query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const filter: any = { isDeleted: false };
        if (search) {
            filter.$text = { $search: search };
        }

        // Additional dynamic filtering
        Object.keys(query).forEach((key) => {
            if (!['page', 'limit', 'sort', 'order', 'search'].includes(key)) {
                if (key === 'categoryIds' || key === 'subcategoryIds') {
                    filter[key] = { $in: Array.isArray(query[key]) ? query[key] : [query[key]] };
                } else {
                    filter[key] = query[key];
                }
            }
        });

        const sortOrder = order === 'ASC' ? 1 : -1;
        const [data, total] = await Promise.all([
            this.courseModel
                .find(filter)
                .populate('categoryIds', 'name')
                .populate('subcategoryIds', 'name')
                .sort({ [sort]: sortOrder as any })
                .skip(skip)
                .limit(parseInt(limit)),
            this.courseModel.countDocuments(filter),
        ]);

        return {
            data,
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(total / parseInt(limit)),
        };
    }

    async findOne(id: string): Promise<Course> {
        const course = await this.courseModel
            .findOne({ _id: id, isDeleted: false })
            .populate('categoryIds', 'name')
            .populate('subcategoryIds', 'name');
        if (!course) {
            throw new NotFoundException('Course not found');
        }
        return course;
    }

    async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
        const session = await this.connection.startSession();
        session.startTransaction();
        try {
            const currentCourse = await this.courseModel.findOne({ _id: id, isDeleted: false }).session(session);
            if (!currentCourse) {
                throw new NotFoundException('Course not found');
            }

            if (updateCourseDto.categoryIds || updateCourseDto.subcategoryIds) {
                const categoryIds = updateCourseDto.categoryIds || (currentCourse.categoryIds as any).map((c) => c.toString());
                const subcategoryIds = updateCourseDto.subcategoryIds || (currentCourse.subcategoryIds as any).map((s) => s.toString());

                // Validate Categories
                const categories = await this.categoryModel.find({
                    _id: { $in: categoryIds },
                    isDeleted: false,
                }).session(session);
                if (categories.length !== categoryIds.length) {
                    throw new BadRequestException('Invalid Categories');
                }

                // Validate SubCategories
                const subcategories = await this.subCategoryModel.find({
                    _id: { $in: subcategoryIds },
                    isDeleted: false,
                }).session(session);
                if (subcategories.length !== subcategoryIds.length) {
                    throw new BadRequestException('Invalid SubCategories');
                }

                // Relationship check
                for (const sub of subcategories) {
                    if (!categoryIds.includes(sub.categoryId.toString())) {
                        throw new BadRequestException(`SubCategory ${sub.name} does not belong to any of the selected categories`);
                    }
                }
            }

            const updatedCourse = await this.courseModel.findOneAndUpdate(
                { _id: id, isDeleted: false },
                updateCourseDto,
                { new: true, session },
            );

            await session.commitTransaction();
            return updatedCourse;
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }

    async remove(id: string): Promise<Course> {
        const course = await this.courseModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            { isDeleted: true },
            { new: true },
        );
        if (!course) {
            throw new NotFoundException('Course not found');
        }
        return course;
    }
}
