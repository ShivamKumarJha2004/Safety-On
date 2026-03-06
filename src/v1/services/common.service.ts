import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CommonService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * @Method save
   * @Description Method for render reset password page
   *
   */
  async save(model: any, data: any) {
    try {
      const save = await model.create(data);
      if (!save) {
        return null;
      }
      return save;
    } catch (err) {
      console.log(err);
      return false;
    }
  }

  /**
   * @Method updateById
   * @Description Method for find & update By id
   *
   */
  async updateById(model: any, id: any, data: any) {
    try {
      const update = await model.findByIdAndUpdate(id, data, { new: true });
      if (!update) {
        return null;
      }
      return update;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method updateByFields
   * @Description Method for update By Fields
   *
   */
  async updateByFields(model: any, query: any, data: any) {
    try {
      const update = await model.findOneAndUpdate(query, data, { new: true });
      if (!update) {
        return null;
      }
      return update;
    } catch (err) {
      console.log(err);
      return err;
    }
  }

  /**
   * @Method updateByFieldsOrCreateRecord
   * @Description Method for update By Fields or create record
   *
   */
  async updateByFieldsOrCreateRecord(model, query, data) {
    console.log(model);
    try {
      const update = await model.findOneAndUpdate(query, data, {
        returnOriginal: false,
        upsert: true,
        new: true,
      });
      if (!update) {
        return null;
      }
      return update;
    } catch (err) {
      console.log(err);
      return err;
    }
  }

  /**
   * @Method updateOneByFields
   * @Description Method for render reset password page
   *
   */
  async updateOneByFields(model: any, query: any, data: any) {
    try {
      await model.updateOne(query, data, { new: true });
      return true;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method insertIfNotExists
   * @Description Method for update By Fields
   *
   */
  async insertIfNotExists(model: any, query: any, data: any) {
    try {
      await model.updateOne(query, data, { upsert: true });
      return true;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method updateOneByFields
   * @Description Method for render reset password page
   *
   */
  async update(model: any, query: any, data: any) {
    try {
      await model.update(query, data);
      return true;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method updateMany
   * @Description Method for update multiple data
   *
   */
  async updateMany(model: any, id: any, data: any) {
    try {
      await model.updateMany(id, data);
      return true;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method findAllByFields
   * @Description Method for find All By Fields
   *
   */
  async findAllByFields(model: any, query: any, sort = {}) {
    try {
      const getAll = await model.find(query).sort(sort).exec();
      if (!getAll) {
        return null;
      }
      return getAll;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method findAllByFieldsWithRange
   * @Description Method for find All By Fields
   *
   */
  async findAllByFieldsWithRange(
    model: any,
    query: any,
    select: any,
    limit: any,
    skip = 0,
    sort = {},
  ) {
    const skipIndex = (Number(skip) - 1) * Number(limit);
    try {
      const getAll = await model
        .find(query)
        .select(select)
        .sort(sort)
        .limit(Number(limit))
        .skip(Number(skipIndex))
        .exec();
      if (!getAll) {
        return null;
      }
      return getAll;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method findAllByFieldsWithSelect
   * @Description Method for get all data with selected fields
   *
   */
  async findAllByFieldsWithSelect(model: any, query: any, select: any) {
    try {
      const getAll = await model.find(query).select(select).lean().exec();
      if (!getAll) {
        return null;
      }
      return getAll;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method findAllWithAggregate
   * @Description Method for get all data with Aggregate
   *
   */
  async findAllWithAggregate(model: any, query: any) {
    try {
      const getAll = await model.aggregate([{ $match: query }]);

      if (!getAll) {
        return null;
      }

      return getAll;
    } catch (err) {
      console.log(err);
      return false;
    }
  }

  /**
   * @Method findAll
   * @Description Method for list all data
   *
   */
  async list(model: any) {
    try {
      const getAll = await model.find().exec();
      if (!getAll) {
        return null;
      }
      return getAll;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method findOneByFields
   * @Description Method for render reset password page
   *
   */
  async findOneByFields(model: any, query: any) {
    try {
      const find = await model.findOne(query).exec();
      if (!find) {
        return null;
      }
      return find;
    } catch (err) {
      console.log(err);
      return false;
    }
  }

  /**
   * @Method findOneById
   * @Description Method for render reset password page
   *
   */
  async findOneById(model: any, id: any) {
    try {
      const find = await model.findById(id).exec();
      if (!find) {
        return null;
      }
      return find;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method findAll
   * @Description Method for render reset password page
   *
   */
  async findAll(model: any, query: any) {
    try {
      const find = await model.find(query).exec();
      if (!find) {
        return null;
      }
      return find;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method delete
   * @Description Method for render reset password page
   *
   */
  async delete(model: any, id: any) {
    try {
      const dataDelete = await model.deleteOne({ _id: id }).exec();
      if (!dataDelete) {
        return null;
      }
      return dataDelete;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method deleteAll
   * @Description Method for deleting all data
   *
   */
  async deleteMany(model: any, condition: any) {
    try {
      const data = await model.deleteMany(condition).exec();
      if (!data) {
        return null;
      }
      return data;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method count
   * @Description Method for render reset password page
   *
   */
  async count(model: any, query: any) {
    try {
      const count = await model.countDocuments(query);
      if (!count) {
        return null;
      }
      return count;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method count
   * @Description Method for render reset password page
   *
   */
  async countData(model: any, query: any, sort = {}) {
    try {
      const count = await model.find(query).sort(sort).count();
      if (!count) {
        return null;
      }
      return count;
    } catch (err) {
      return err;
    }
  }

  /**
   * @Method includePasswordById
   * @Description Method for including password in response
   *
   */
  async includePasswordById(model: any, id: any) {
    try {
      const data = await model.findById(id).select('+password');
      if (!data) {
        return null;
      }
      return data;
    } catch (err) {
      return err;
    }
  }
  /**
   * @Method includePasswordByEmail
   * @Description Method for including password in response
   *
   */
  async includePasswordByEmail(model: any, email: string) {
    try {
      const data = await model
        .findOne({ email: email.toLowerCase(), isVerified: true, status: true })
        .select('+password');
      if (!data) {
        return null;
      }
      return data;
    } catch (err) {
      return err;
    }
  }
  /**
   * @Method delete one
   * @Description Method for deleting data by fields
   *
   */
  async deleteOneByFields(model: any, query: any) {
    try {
      const data = await model.deleteOne(query).exec();
      if (!data) {
        return null;
      }
      return data;
    } catch (err) {
      return err;
    }
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}
