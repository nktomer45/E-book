import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './category.schema';
import { CreateCategoryDto, UpdateCategoryDto, QueryDto } from './dto/category.dto';

@Injectable()
export class CategoryService {
    constructor(
        @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    ) { }

    async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
        const category = new this.categoryModel(createCategoryDto);
        return await category.save();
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
                filter[key] = query[key];
            }
        });

        const sortOrder = order === 'ASC' ? 1 : -1;
        const [data, total] = await Promise.all([
            this.categoryModel
                .find(filter)
                .sort({ [sort]: sortOrder as any })
                .skip(skip)
                .limit(parseInt(limit)),
            this.categoryModel.countDocuments(filter),
        ]);

        return {
            data,
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(total / parseInt(limit)),
        };
    }

    async findOne(id: string): Promise<Category> {
        const category = await this.categoryModel.findOne({ _id: id, isDeleted: false });
        if (!category) {
            throw new NotFoundException('Category not found');
        }
        return category;
    }

    async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
        const category = await this.categoryModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            updateCategoryDto,
            { new: true },
        );
        if (!category) {
            throw new NotFoundException('Category not found');
        }
        return category;
    }

    async remove(id: string): Promise<Category> {
        const category = await this.categoryModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            { isDeleted: true },
            { new: true },
        );
        if (!category) {
            throw new NotFoundException('Category not found');
        }
        return category;
    }

    async getCategoryStats() {
        return await this.categoryModel.aggregate([
            { $match: { isDeleted: false } },
            {
                $lookup: {
                    from: 'subcategories',
                    localField: '_id',
                    foreignField: 'categoryId',
                    as: 'subcategories',
                },
            },
            {
                $project: {
                    name: 1,
                    subCategoryCount: {
                        $size: {
                            $filter: {
                                input: '$subcategories',
                                as: 'sub',
                                cond: { $eq: ['$$sub.isDeleted', false] },
                            },
                        },
                    },
                },
            },
        ]);
    }
}
