import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaClient } from 'generated/prisma';
import { PaginationDto } from 'src/common/dto';

@Injectable()
export class ProductsService extends PrismaClient implements OnModuleInit{

  private readonly logger = new Logger('ProductsService')
  onModuleInit() {
    this.$connect()
    this.logger.log('database conected')
  }
  create(createProductDto: CreateProductDto) {

    return this.product.create({
      data: createProductDto
    })
  }

  async findAll(paginationDto:PaginationDto) {

    const { page,limit } = paginationDto;

    const totalPage = await this.product.count({where: {avaible:true}})
    const lastPage = Math.ceil(totalPage / limit!)
    return {
      data: await this.product.findMany({
        skip: (page! -1) * limit!,
        take: limit,
        where:{
          avaible:true
        }
      }),
      meta:{
        totalPage,
        page,
        lastPage
      }
    }
  }

  async findOne(id: number) {
    const product = await this.product.findFirst({
      where:{id, avaible:true}
    })

    if (!product ){
      throw new NotFoundException(`Product with id #${ id } not found`)
    }
  }

  async update(id: number, updateProductDto: UpdateProductDto) {

    const {id: _, ...data} = updateProductDto
    await this.findOne(id)

    return this.product.update({
      where:{id},
      data:data
    })
  }

  async remove(id: number) {

    /* await this.findOne(id)
    return this.product.delete({
      where:{id}
    })
  */

    const product = this.product.update({
      where:{id},
      data:{
        avaible:false
      }
    })
    return product
  }
}
