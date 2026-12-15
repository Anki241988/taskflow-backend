import express from "express"
import cors from "cors"
import dotenv from "dotenv"
dotenv.config()

import { PrismaClient } from "./generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"

const connectionString = process.env.DATABASE_URL;

if(!connectionString){
    throw new Error("db_url missing")
}

const adapter=new PrismaPg({connectionString})
const prisma=new PrismaClient({adapter})

const app= express()
app.use(express.json())
app.use(cors())

 await prisma.$connect();
console.log('db connected successfully')

app.listen(Number(process.env.PORT),()=>{
   console.log(`api server running on : ${process.env.PORT}`)
})

app.get("/",(req,res)=>{
    res.status(200).json("Taskflow API is running")
})


//read api

app.get('/api/categories',async(req,res)=>{
    const categories=await prisma.category.findMany();
    res.status(200).json(categories);
})

//create api

app.post('/api/categories',async(req,res)=>{
    const {name}=req.body;
    if(typeof name!=="string"|| name.trim()===""){
        return res.status(400).json({
            message:"valid category name required"
        });

    }
    try{
    const createCategory=await prisma.category.create({
        data:{
            name
        }
    });
    res.status(201).json(createCategory);
}
catch(error){

    console.error(error);

    res.status(500).json({
        message:"failed to create category"})
}
})

//get all tasks

app.get('/api/tasks',async(req,res)=>{
    try{
    const tasks=await prisma.task.findMany();
    res.status(200).json(tasks);
    }
    catch(error){

        console.error(error);

        res.status(500).json({
            message:"failed to get all tasks"
        })
    }
})

//get single task by id

app.get('/api/tasks/:id',async(req,res)=>{
    try{
        const id=Number(req.params.id);
        if(!Number.isInteger(id)||id <=0){
            return res.status(400).json({
                message:"invalid task id"
            })
        }
    const tasks=await prisma.task.findUnique({
        where:{
            id:id
        }
    });
    if(!tasks){
        return res.status(404).json({
            message:"task not found"
        })
    }
    res.status(200).json(tasks);
    }
    catch(error){

        console.error(error);

        res.status(500).json({
            message:"failed to get task"
        })
    }
})

//create task

app.post("/api/tasks",async(req,res)=>{
    try{
        const{title,description,categoryId}=req.body;
    
    if(typeof title !=="string"||title.trim()===""){
        return res.status(400).json({
            message:"valid task title required"
        });
    }

    if(!Number.isInteger(categoryId)|| categoryId <=0){
        return res.status(400).json({
            message:"valid category id required"
        });
    }

    const cateogory=await prisma.category.findUnique({
        where:{
            id:categoryId
        }
    });

    if(!cateogory){
        return res.status(400).json({
            message:"category does not exist"
        });
    }
    const task=await prisma.task.create({
        data:{
            title,
            description,
            categoryId
        }
    });
    res.status(201).json(task);
}catch(error){
    console.error(error);

    res.status(500).json({
        message:"failed to create task"
    })
}
});


//update 

app.patch("/api/task/:id",async(req,res)=>{
    try{
        const id=Number(req.params.id);

        if(!Number.isInteger(id)||id<=0){
            return res.status(400).json({
                message:"invalid task id"
            })
        }
        const{title,description,completed,categoryId}=req.body;

        if(title !==undefined && (typeof title !=="string"|| title.trim()===""))
        {
            return res.status(400).json({
                message:"valid task title required"
            });
        }

        if(completed !==undefined && typeof completed !=="boolean"){

            return res.status(400).json({
                message:"completed must be a boolean"
            });
        }

        const existingTask =await prisma.task.findUnique({
            where:{
                id
            }
        });

        if(!existingTask){

            return res.status(404).json({
                message:"task not found"
            });
        }
        const updatedTask=await prisma.task.update({
            where:{
                id
            },
            data:{
                ...(title !=undefined && {title}),
                ...(description !=undefined && {description}),
                ...(completed !=undefined && {completed}),
                ...(categoryId !=undefined && {categoryId})
            }
        });
    res.status(200).json(updatedTask);

    
    }
catch(error){
    console.error(error);
    res.status(500).json({
        message: "failed to update task"
    });
}
});

//delete


app.delete("/api/task/:id",async(req,res)=>{
    try{
        const id=Number(req.params.id);

        if(!Number.isInteger(id)||id<=0){
            return res.status(400).json({
                message:"invalid task id"
            })
        }
       

        const existingTask =await prisma.task.findUnique({
            where:{
                id
            }
        });

        if(!existingTask){

            return res.status(404).json({
                message:"task not found"
            });
        }
        const deleteTask=await prisma.task.delete({
            where:{
                id
           
            }
        });
    res.status(200).json(deleteTask);

    
    }
catch(error){
    console.error(error);
    res.status(500).json({
        message: "failed to delete task"
    });
}
});