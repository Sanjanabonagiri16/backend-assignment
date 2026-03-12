import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Candidate extends Model {
  declare public id: number;
  declare public name: string;
  declare public phone: string;
  declare public skills: string;
  declare public yearsOfExperience: number;
  declare public location: string;
}

Candidate.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    skills: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    yearsOfExperience: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'candidates',
  }
);

export default Candidate;
