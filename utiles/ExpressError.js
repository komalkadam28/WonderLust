const { model } = require("mongoose");

class ExpressError extends Error{
    constructor(statusCode,message){
        super();
        this.statusCode=statusCode;
        this.message=message;
    }
}
model.exports=ExpressError;