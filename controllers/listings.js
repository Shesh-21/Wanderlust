//Controllers is the implementation of MVC framework
//we shifted the actual work of routes to another folder called Controllers
//Controllers will contain core backend functions 
const Listing = require("../models/listing");

module.exports.index = async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("../views/listings/index.ejs",{allListings});
};

//New route
module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
};

//Show route
module.exports.showListings = async (req,res)=>{
    let {id} = req.params;
    //nested populate
   const listing = await Listing.findById(id)
   .populate({path:"reviews", populate:{path:"author"},}).populate("owner");
   if(!listing){
        req.flash("error","This listing has been deleted or does not exists!");
        return res.redirect("/listings");
   }
   console.log(listing);
   res.render("../views/listings/show.ejs",{listing});
};

//Create route
module.exports.createListing = async(req,res,next) => {
        // let {title,description,image,price,location,country} = req.body;
        let url = req.file.path;
        let filename = req.file.filename;
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url,filename};
        await newListing.save();
        req.flash("success","New listing created!");
        res.redirect("/listings");
};

//Edit route
module.exports.renderEditForm = async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","This listing has been deleted or does not exists!");
        return res.redirect("/listings");
    }
    let currImage = listing.image.url;
    currImage = currImage.replace("/upload","/upload/w_250");
    res.render("../views/listings/edit.ejs",{listing,currImage});
};

//Update route
module.exports.updateListing = async (req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});
    
    if(typeof req.file !== 'undefined'){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url,filename};
    await listing.save();
    }
    req.flash("success","Listing updated.");
    res.redirect(`/listings/${id}`);
};

//Delete route
module.exports.destroyListing = async (req,res)=>{
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing Deleted.");
    res.redirect("/listings");
};