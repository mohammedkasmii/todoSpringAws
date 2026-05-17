package com.ehei.todo.mapper;

import com.ehei.todo.dto.todo.TodoRequest;
import com.ehei.todo.dto.todo.TodoResponse;
import com.ehei.todo.entity.Todo;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface TodoMapper {

    Todo toEntity(TodoRequest request);

    TodoResponse toResponse(Todo todo);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "completed", ignore = true)
    void updateEntityFromRequest(TodoRequest request, @MappingTarget Todo entity);
}
