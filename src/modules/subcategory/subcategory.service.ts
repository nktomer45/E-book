import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubCategory, SubCategoryDocument } from './subcategory.schema';
import { CreateSubCategoryDto, UpdateSubCategoryDto } from './dto/subcategory.dto';
import { QueryDto } from '../category/dto/category.dto';
import { Category, CategoryDocument } from '../category/category.schema';

@Injectable()
export class SubCategoryService {
    constructor(
        @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategoryDocument>,
        @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    ) { }

    async create(createSubCategoryDto: CreateSubCategoryDto): Promise<SubCategory> {
        // Validate category exists
        const category = await this.categoryModel.findOne({ _id: createSubCategoryDto.categoryId, isDeleted: false });
        if (!category) {
            throw new BadRequestException('Invalid Category');
        }

        const subCategory = new this.subCategoryModel(createSubCategoryDto);
        return await subCategory.save();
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
            this.subCategoryModel
                .find(filter)
                .populate('categoryId', 'name')
                .sort({ [sort]: sortOrder as any })
                .skip(skip)
                .limit(parseInt(limit)),
            this.subCategoryModel.countDocuments(filter),
        ]);

        return {
            data,
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(total / parseInt(limit)),
        };
    }

    async findOne(id: string): Promise<SubCategory> {
        const subCategory = await this.subCategoryModel.findOne({ _id: id, isDeleted: false }).populate('categoryId', 'name');
        if (!subCategory) {
            throw new NotFoundException('SubCategory not found');
        }
        return subCategory;
    }

    async update(id: string, updateSubCategoryDto: UpdateSubCategoryDto): Promise<SubCategory> {
        if (updateSubCategoryDto.categoryId) {
            const category = await this.categoryModel.findOne({ _id: updateSubCategoryDto.categoryId, isDeleted: false });
            if (!category) {
                throw new BadRequestException('Invalid Category');
            }
        }
        const subCategory = await this.subCategoryModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            updateSubCategoryDto,
            { new: true },
        );
        if (!subCategory) {
            throw new NotFoundException('SubCategory not found');
        }
        return subCategory;
    }

    async remove(id: string): Promise<SubCategory> {
        const subCategory = await this.subCategoryModel.findOneAndUpdate(
            { _id: id, isDeleted: false },
            { isDeleted: true },
            { new: true },
        );
        if (!subCategory) {
            throw new NotFoundException('SubCategory not found');
        }
        return subCategory;
    }
}
