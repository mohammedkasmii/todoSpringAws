package com.ehei.todo.service;

import com.ehei.todo.dto.todo.TodoRequest;
import com.ehei.todo.dto.todo.TodoResponse;
import com.ehei.todo.entity.Todo;
import com.ehei.todo.entity.User;
import com.ehei.todo.exception.ResourceNotFoundException;
import com.ehei.todo.exception.UnauthorizedException;
import com.ehei.todo.mapper.TodoMapper;
import com.ehei.todo.repository.TodoRepository;
import com.ehei.todo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TodoService {

    private final TodoRepository todoRepository;
    private final UserRepository userRepository;
    private final TodoMapper todoMapper;

    public TodoResponse createTodo(TodoRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Todo todo = todoMapper.toEntity(request);
        todo.setUser(user);
        todo.setCompleted(false);

        Todo savedTodo = todoRepository.save(todo);
        return todoMapper.toResponse(savedTodo);
    }

    public TodoResponse updateTodo(Long id, TodoRequest request, String username) {
        Todo todo = getTodoIfAuthorized(id, username);
        
        todoMapper.updateEntityFromRequest(request, todo);
        Todo updatedTodo = todoRepository.save(todo);
        return todoMapper.toResponse(updatedTodo);
    }

    public void deleteTodo(Long id, String username) {
        Todo todo = getTodoIfAuthorized(id, username);
        todoRepository.delete(todo);
    }

    public TodoResponse getTodoById(Long id, String username) {
        Todo todo = getTodoIfAuthorized(id, username);
        return todoMapper.toResponse(todo);
    }

    public Page<TodoResponse> getAllTodos(String username, Boolean completed, Pageable pageable) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Page<Todo> todosPage;
        if (completed != null) {
            todosPage = todoRepository.findByUserIdAndCompleted(user.getId(), completed, pageable);
        } else {
            todosPage = todoRepository.findByUserId(user.getId(), pageable);
        }

        return todosPage.map(todoMapper::toResponse);
    }

    public TodoResponse markAsCompleted(Long id, boolean completed, String username) {
        Todo todo = getTodoIfAuthorized(id, username);
        todo.setCompleted(completed);
        Todo updatedTodo = todoRepository.save(todo);
        return todoMapper.toResponse(updatedTodo);
    }

    private Todo getTodoIfAuthorized(Long id, String username) {
        Todo todo = todoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Todo not found"));

        if (!todo.getUser().getUsername().equals(username)) {
            throw new UnauthorizedException("You are not authorized to access this todo");
        }

        return todo;
    }
}
