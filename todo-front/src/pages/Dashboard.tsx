import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { todoService } from '../services/todoService';
import type { Todo } from '../types';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { LogOut, Plus, CheckCircle2, Circle, Clock, Trash2, Edit2, AlertCircle } from 'lucide-react';
import TodoModal from '../components/TodoModal';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<Todo | undefined>();
  const [filter, setFilter] = useState<'ALL' | 'COMPLETED' | 'PENDING'>('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['todos', filter],
    queryFn: () => todoService.getAll({ 
      completed: filter === 'ALL' ? undefined : filter === 'COMPLETED'
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: todoService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, completed }: { id: number, completed: boolean }) => 
      todoService.markCompleted(id, completed),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this todo?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (todo: Todo) => {
    setSelectedTodo(todo);
    setIsModalOpen(true);
  };

  const priorityColors = {
    HIGH: 'text-red-400 bg-red-400/10',
    MEDIUM: 'text-yellow-400 bg-yellow-400/10',
    LOW: 'text-green-400 bg-green-400/10',
  };

  return (
    <div className="min-h-screen p-6 max-w-5xl mx-auto">
      <header className="flex justify-between items-center mb-8 glass-panel p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Tasks</h1>
          <p className="text-slate-400">Welcome back, {user?.username}!</p>
        </div>
        <div className="flex gap-4">
          <Button onClick={() => { setSelectedTodo(undefined); setIsModalOpen(true); }}>
            <Plus className="w-5 h-5 mr-2" />
            New Task
          </Button>
          <Button variant="secondary" onClick={logout}>
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="flex gap-4 mb-6">
        {['ALL', 'PENDING', 'COMPLETED'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === f 
                ? 'bg-primary text-white' 
                : 'bg-card text-slate-400 hover:text-foreground'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : data?.content.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 glass-panel text-slate-400">
          <AlertCircle className="w-12 h-12 mb-4 opacity-50" />
          <p>No tasks found. Create a new one!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {data?.content.map((todo) => (
            <div 
              key={todo.id} 
              className={`glass-panel p-5 flex items-start gap-4 transition-all hover:translate-x-1 ${
                todo.completed ? 'opacity-60' : ''
              }`}
            >
              <button 
                onClick={() => toggleMutation.mutate({ id: todo.id, completed: !todo.completed })}
                className="mt-1 flex-shrink-0 text-slate-400 hover:text-primary transition-colors"
              >
                {todo.completed ? (
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                ) : (
                  <Circle className="w-6 h-6" />
                )}
              </button>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className={`text-lg font-medium truncate ${todo.completed ? 'line-through text-slate-400' : 'text-foreground'}`}>
                    {todo.title}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[todo.priority]}`}>
                    {todo.priority}
                  </span>
                </div>
                
                {todo.description && (
                  <p className="text-slate-400 text-sm line-clamp-2 mb-3">
                    {todo.description}
                  </p>
                )}
                
                {todo.dueDate && (
                  <div className="flex items-center text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 mr-1.5" />
                    Due: {new Date(todo.dueDate).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className="flex gap-2 flex-shrink-0">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(todo)}>
                  <Edit2 className="w-4 h-4 text-slate-400 hover:text-primary" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(todo.id)}>
                  <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <TodoModal 
          todo={selectedTodo} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}
    </div>
  );
}
