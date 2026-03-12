import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Role extends Model {
  declare public id: string; // e.g., 'backend-engineer'
  declare public title: string;
  declare public description: string;
  declare public requiredSkills: string;
  declare public minExperience: number;
  declare public locationConstraint: string;
  declare public evaluationCriteria: string;
}

Role.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    requiredSkills: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    minExperience: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    locationConstraint: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    evaluationCriteria: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'roles',
  }
);

export default Role;
