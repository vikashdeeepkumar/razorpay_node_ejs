import express from 'express';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import { validateWebhookSignature } from 'razorpay/dist/utils/razorpay-utils.js';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8001;

//middleware
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

//rendring and sending key for later use
app.get('/',(req,res)=>{
    res.render("index",{key:process.env.RAZORPAY_KEY_ID});
})


//create order routes later use MVC 
app.post("/create-order", async (req, res) => {
  try{
    const options = {
      amount: req.body.amount * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    }

    const order = await razorpay.orders.create(options)
    res.json(order);

  }catch(err){
    res.status(500).send({error: err.message })
  }
})



//verify order routes
app.post("/verify-payment", (req, res) => {
  try{
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const body = razorpay_order_id + '|' + razorpay_payment_id;

    const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);
    if (isValidSignature) {
      res.status(200).json({ status: 'ok' });
      console.log("Payment verification successful");
    }else {
      res.status(400).json({ status: 'verification_failed' });
      console.log("Payment verification failed");
    }

  }catch(err){
    res.status(500).send({error: err.message })
  }
})


//payment suucess page
app.get("/payment-success", (req, res) => {
  res.render('success');
})

app.listen(PORT, () => {
  console.log(`Server running on  http://localhost:${PORT}`);
});

