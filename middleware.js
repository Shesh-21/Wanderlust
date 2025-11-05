const Listing = require("./models/listing");
const ExpressError = require("./util/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const Review = require("./models/review");

//Middleware checking whether user is logged in!
module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("error","You have to login first to create listing");
        return res.redirect("/login");
    }
    next();
}

//Middleware for saving redirectURL basically originalUrl
module.exports.saveRedirectUrl = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

// Middleware for authorization
module.exports.isOwner = async (req,res,next)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    //authorization
    if(!listing.owner._id.equals(res.locals.currUser._id)){ 
        req.flash("error","Permission Denied!!");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

//Middleware for validate listing
module.exports.validateListing = (req,res,next) =>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
};

//Middleware for validate reviews
module.exports.validateReview = (req,res,next) =>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
};

//Middleware for delete review authorization
module.exports.isreviewAuthor = async (req,res,next)=>{
    let {id,reviewId} = req.params;
    let review = await Review.findById(reviewId);
    //authorization
    if(!review.author.equals(res.locals.currUser._id)){ 
        req.flash("error","Only authors have access, you are not an author of this.");
        return res.redirect(`/listings/${id}`);
    }
    next();
};