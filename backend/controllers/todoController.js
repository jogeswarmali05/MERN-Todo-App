const Todo = require("../models/Todo");
const todo = require("../models/Todo");

const createTodo = async (req,res) => {
    try{
        const {title,description,priority,dueDate} = req.body;

        if(!title){
            return res.status(400).json({
                message:"Title is required"
            })
        }
        const todo = await Todo.create({
            user:req.user,
            title,
            description,
            priority,
            dueDate
        });

        res.status(201).json({
            message:"Todo created successfully",
            todo
        });
    }catch(error){
        res.status(500).json({
            message:error.message
        });
    }
};

const getTodos = async (req,res) =>{
    try{
        const todos = await Todo.find({
            user:req.user
        }).sort({ createdAt: -1});

        res.status(200).json(todos)
    }catch(error){
        res.status(500).json({
            message:error.message
        });
    }
};

const updateTodo = async (req,res) => {
    try{
        const todo =await Todo.findOneAndUpdate(
        {
            _id:req.params.id,
            user:req.user
        },
        req.body,
        {
            new: true,
            runValidators:true
        }
        );

        if(!todo){
            return res.status(404).json({
                message:"todo not found"
            })
        }
        res.status(200).json({
            message:"Todo updated successfully",
            todo
        });
    }catch(error){
        res.status(500).json({
            message:error.message
        })
    }
};


const deleteTodo = async (req,res) => {
    try{
        const todo = await Todo.findOneAndDelete({
            _id:req.params.id,
            user:req.user
        });

        if(!todo){
            return res.status(404).json({
                message:"Todo not found"
            })
        }
        res.status(200).json({
            message:"Todo deleted successfully"
        })
    }catch(error){
        res.status(500).json({
            message:error.mesage
        })
    }
}

module.exports= {createTodo,getTodos,updateTodo,deleteTodo}