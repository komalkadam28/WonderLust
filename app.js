const express=require("express");
const app=express();
const mongoose=require("mongoose");
const Listing=require("./models/listing.js");
const path=require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate"); //ejsmate helps create templates or layouts
const wrapAsync=require("./utiles/wrapAsync.js");
const ExpressError=require("./utiles/ExpressError.js");
const { listingSchema } = require("./schema.js");

main().catch(err => console.log(err));

const MONGOOSE_URL="mongodb://127.0.0.1:27017/wonderlust";

main()
    .then(()=>{
        console.log("Connection successful");
    })
    .catch((err) => {
        console.log(err)
    });

async function main() {
  await mongoose.connect(MONGOOSE_URL);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

app.get("/",(req,res)=>{
    res.send("mhaje!");  
});

// app.get("/testinglisting",async (req,res)=>{
//     let sampleListing=new listing({
//         title: "My Home",
//         description:"By the beach",
//         price:1200,
//         location:"Goa",
//         country:"India",
//     });
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("Sucessful");

// });

//index Route
app.get("/listings",async(req,res)=>{
    const allListings=await Listing.find({});
    res.render("listings/index.ejs",{allListings});
});

//new
app.get("/listings/new",(req,res)=>{
    res.render("listings/new.ejs");
});
//earlier new was created after show but it gave an error
//as show route has id in it "/listings/:id" so it was taking new as id 
//so we placed it above show route

//show route 
app.get("/listings/:id",wrapAsync( async(req,res)=>{
    let {id}= req.params;
    const listing =await Listing.findById(id);
    res.render("listings/show.ejs",{listing});
}));

//create route
app.post("/listings",wrapAsync(async(req,res,next)=>{
    let result=listingSchema.validate(req.body);
    console.log(result);
    if(result.error){
        throw new ExpressError(404,result.error);
    }
    const newListing= new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");   
}));

//edit route
app.get("/listings/:id/edit",wrapAsync(async(req,res)=>{
    let {id}=req.params;
    const listing =await Listing.findById(id);
    res.render("listings/edit.ejs",{listing});
}));

//update route
app.put("/listings/:id",wrapAsync(async(req,res)=>{
    let {id}=req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect(`/listings/${id}`);
}));

//delete
app.delete("/listings/:id",wrapAsync(async(req,res)=>{
    let {id}=req.params;
    let deletedList=await Listing.findByIdAndDelete(id);
    console.log(deletedList);
    res.redirect("/listings");
}));

// app.all("/*",(req,res,next)=>{
//     next(new ExpressError(404,"Page not found"));
// });

app.use((req, res, next) => {
    next(new expressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { message });
});


app.listen(8080,()=>{
    console.log("Listing at port 8080");
});