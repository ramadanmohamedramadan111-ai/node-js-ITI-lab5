const mongoose = require("mongoose");

const donationSchema =
new mongoose.Schema({

    amount:{

        type:Number,

        required:true

    },

    status:{

        type:String,

        enum:[
            "pending",
            "completed",
            "failed"
        ],

        default:"pending"

    },

    user:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"User",

        required:true

    },

    providerSessionId:String,

    link:String

},{
    timestamps:true
});

module.exports=
mongoose.model(
"Donation",
donationSchema
);