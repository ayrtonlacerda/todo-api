import { ApiProperty } from '@nestjs/swagger';

export class Todo {
  @ApiProperty({
    description: 'Unique identifier for the todo',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'The title or description of the todo',
    example: 'Buy groceries',
  })
  title: string;

  @ApiProperty({
    description: 'Whether the todo is completed',
    example: false,
    default: false,
  })
  completed: boolean;
}
