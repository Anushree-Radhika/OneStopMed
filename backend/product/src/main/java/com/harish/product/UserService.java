package com.harish.product;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

@Service
public class UserService {
    private List<User> userList = new ArrayList<>();
    private Long nextId = 1L;
    public List<User> fetchAllUsers(){
        return userList;
    }
    public void addUser(User user){
        user.setId(nextId++);
        userList.add(user);
        // return userList;
    } 
    public Optional<User> fetchUser(Long id){
        return userList.stream()
                .filter(user -> user.getId().equals(id))
                .findFirst();
        // for (User user : userList){
        //     if(user.getId().equals(id)){
        //         return user;
        //     }
        // }
        // return null;
    }

    public boolean updateUser(Long id, User updateUser){
        return userList.stream()
                .filter(user -> user.getId().equals(id))
                .findFirst()
                .map(existingUser -> {
                    existingUser.setFirstName(updateUser.getFirstName());
                    existingUser.setLastName(updateUser.getLastName());
                    return true;
                }).orElse(false);

    }
}
