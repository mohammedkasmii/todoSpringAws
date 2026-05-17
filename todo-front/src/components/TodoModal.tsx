import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { todoService } from '../services/todoService';
import type { Todo, TodoRequest } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { X } from 'lucide-react';

interface TodoModalProps {
  todo?: Todo;
  onClose: () => void;
}

export default function TodoModal({ todo, onClose }: TodoModalProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<TodoRequest>({
    defaultValues: {
      title: todo?.title || '',
      description: todo?.description || '',
      priority: todo?.priority || 'MEDIUM',
      dueDate: todo?.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 16) : null,
    }
  });

  const mutation = useMutation({
    mutationFn: (data: TodoRequest) => 
      todo ? todoService.update(todo.id, data) : todoService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      onClose();
    },
  });

  const onSubmit = (data: TodoRequest) => {
    mutation.mutate({
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-card w-full max-w-md rounded-2xl shadow-2xl border border-border/50 animate-slide-up">
        <div className="flex justify-between items-center p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">
            {todo ? 'Edit Task' : 'Create Task'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <Input
            label="Title"
            placeholder="What needs to be done?"
            error={errors.title?.message}
            {...register('title', { required: 'Title is required' })}
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-sm font-medium text-slate-300">Description</label>
            <textarea
              className="flex min-h-[100px] w-full rounded-lg border border-border bg-card/50 px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary resize-y"
              placeholder="Add details..."
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-slate-300">Priority</label>
              <select
                className="flex h-11 w-full rounded-lg border border-border bg-card/50 px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                {...register('priority')}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <Input
              label="Due Date"
              type="datetime-local"
              {...register('dueDate')}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={mutation.isPending}>
              {todo ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
