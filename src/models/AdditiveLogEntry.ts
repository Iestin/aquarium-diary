import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Tank } from './Tank'; // Assuming there is a Tank entity

@Entity()
export class AdditiveLogEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tank, tank => tank.additiveLogEntries)
  tank: Tank;

  @Column({ length: 100 })
  additiveName: string;

  @Column({ nullable: true, length: 50 })
  amount?: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  dateTime: Date;

  @Column({ nullable: true, length: 255 })
  comment?: string;
}