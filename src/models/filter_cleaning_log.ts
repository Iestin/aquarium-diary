import { DataTypes, Model } from 'sequelize';
import sequelize from '../database';

interface FilterCleaningLogAttributes {
  id: number;
  tankId: string;
  dateTime: Date;
  comment?: string;
}

export class FilterCleaningLog extends Model<FilterCleaningLogAttributes> implements FilterCleaningLogAttributes {
  public id!: number;
  public tankId!: string;
  public dateTime!: Date;
  public comment?: string;

  static associate(models: any) {
    // Assuming there is a Tank model
    FilterCleaningLog.belongsTo(models.Tank, { foreignKey: 'tankId' });
  }
}

FilterCleaningLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    tankId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    dateTime: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'FilterCleaningLog',
    tableName: 'filter_cleaning_logs',
    timestamps: false,
  }
);

export default FilterCleaningLog;