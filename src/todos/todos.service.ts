import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodosService {
  private readonly dataDir = join(process.cwd(), 'data');
  private readonly dataFile = join(this.dataDir, 'todos.json');

  /**
   * Ensures the data directory and file exist
   */
  private async ensureDataFileExists(): Promise<void> {
    try {
      // Check if directory exists, create if not
      await fs.mkdir(this.dataDir, { recursive: true });

      // Check if file exists
      try {
        await fs.access(this.dataFile);
      } catch {
        // File doesn't exist, create with empty array
        await fs.writeFile(this.dataFile, JSON.stringify([], null, 2), 'utf-8');
      }
    } catch (error) {
      throw new InternalServerErrorException('Failed to initialize data storage');
    }
  }

  /**
   * Reads todos from the JSON file
   */
  private async readTodos(): Promise<Todo[]> {
    await this.ensureDataFileExists();

    try {
      const data = await fs.readFile(this.dataFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      throw new InternalServerErrorException('Failed to read todos from storage');
    }
  }

  /**
   * Writes todos to the JSON file
   */
  private async writeTodos(todos: Todo[]): Promise<void> {
    try {
      await fs.writeFile(
        this.dataFile,
        JSON.stringify(todos, null, 2),
        'utf-8',
      );
    } catch (error) {
      throw new InternalServerErrorException('Failed to write todos to storage');
    }
  }

  /**
   * Create a new todo
   */
  async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const todos = await this.readTodos();

    const newTodo: Todo = {
      id: uuidv4(),
      title: createTodoDto.title,
      completed: false,
    };

    todos.push(newTodo);
    await this.writeTodos(todos);

    return newTodo;
  }

  /**
   * Get all todos
   */
  async findAll(): Promise<Todo[]> {
    return await this.readTodos();
  }

  /**
   * Get a single todo by ID
   */
  async findOne(id: string): Promise<Todo> {
    const todos = await this.readTodos();
    const todo = todos.find((t) => t.id === id);

    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    return todo;
  }

  /**
   * Update a todo by ID
   */
  async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    const todos = await this.readTodos();
    const todoIndex = todos.findIndex((t) => t.id === id);

    if (todoIndex === -1) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    // Update only provided fields
    if (updateTodoDto.title !== undefined) {
      todos[todoIndex].title = updateTodoDto.title;
    }
    if (updateTodoDto.completed !== undefined) {
      todos[todoIndex].completed = updateTodoDto.completed;
    }

    await this.writeTodos(todos);

    return todos[todoIndex];
  }

  /**
   * Delete a todo by ID
   */
  async remove(id: string): Promise<void> {
    const todos = await this.readTodos();
    const todoIndex = todos.findIndex((t) => t.id === id);

    if (todoIndex === -1) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    todos.splice(todoIndex, 1);
    await this.writeTodos(todos);
  }
}
