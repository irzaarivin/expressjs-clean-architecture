// domain/repositories/user.repository.contract.js

module.exports = () => {
    return {
        getUsers: async (params) => { throw new Error('Not implemented: getUsers') },
        getUserStats: async () => { throw new Error('Not implemented: getUserStats') },
        getLatestUsers: async (limit) => { throw new Error('Not implemented: getLatestUsers') },
        getOneUser: async (param) => { throw new Error('Not implemented: getOneUser') },
        findUserById: async (id) => { throw new Error('Not implemented: findUserById') },
        findUserByUsername: async (username) => { throw new Error('Not implemented: findUserByUsername') },
        createUser: async (data) => { throw new Error('Not implemented: createUser') },
        bulkInsert: async (data) => { throw new Error('Not implemented: bulkInsert') },
        updateUser: async (id, data) => { throw new Error('Not implemented: updateUser') },
        deleteUser: async (id) => { throw new Error('Not implemented: deleteUser') },
    }
}