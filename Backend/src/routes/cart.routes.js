import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { validateAddToCart, validateIncrementCartItemQuantity, validateDecrementCartItemQuantity, validateRemoveCartItem, validateBuyNowOrder, validateOrderLookup } from "../validator/cart.validator.js";
import { addToCart, createOrderController, createBuyNowOrderController, getCart, incrementCartItemQuantity, decrementCartItemQuantity, removeCartItem, verifyOrderController, getOrderController } from '../controllers/cart.controller.js';


const router = express.Router();


/**
 * @route POST /api/cart/add/:productId/:variantId
 * @desc Add item to cart
 * @access Private
 * @argument productId - ID of the product to add
 * @argument variantId - ID of the variant to add
 * @argument quantity - Quantity of the item to add (optional, default: 1)
 */
router.post("/add/:productId/:variantId", authenticateUser, validateAddToCart, addToCart)



/**
 * @route GET /api/cart
 * @desc Get user's cart
 * @access Private
 */
router.get('/', authenticateUser, getCart)


/**
 * @route PATCH /api/cart/quantity/increment/:productId/:variantId
 * @desc Increment item quantity in cart by one
 * @access Private
 * @argument productId - ID of the product to update
 * @argument variantId - ID of the variant to update
 */
router.patch("/quantity/increment/:productId/:variantId", authenticateUser, validateIncrementCartItemQuantity, incrementCartItemQuantity)

/**
 * @route PATCH /api/cart/quantity/decrement/:productId/:variantId
 * @desc Decrement item quantity in cart by one (minimum 1)
 * @access Private
 */
router.patch("/quantity/decrement/:productId/:variantId", authenticateUser, validateDecrementCartItemQuantity, decrementCartItemQuantity)

/**
 * @route DELETE /api/cart/item/:productId/:variantId
 * @desc Remove an item (one product variant) from the cart
 * @access Private
 */
router.delete("/item/:productId/:variantId", authenticateUser, validateRemoveCartItem, removeCartItem)

/**
 * @route POST /api/cart/payment/create/buy-now/:productId/:variantId
 * @desc Create a payment order for a single product variant (skips the cart)
 * @access Private
 */
router.post("/payment/create/buy-now/:productId/:variantId", authenticateUser, validateBuyNowOrder, createBuyNowOrderController)


/**
 * @route POST /api/cart/payment/create/order
 * @desc Create a payment order for all items in the user's cart
 * @access Private
 */
router.post("/payment/create/order", authenticateUser, createOrderController)

/**
 * @route POST /api/cart/payment/verify/order
 * @desc Verify a payment order after the user completes the payment on Razorpay
 * @access Private 
 */
router.post("/payment/verify/order", authenticateUser, verifyOrderController)

/**
 * @route GET /api/cart/payment/order/:orderId
 * @desc Get details of a payment order by its ID
 * @access Private
 */
router.get("/payment/order/:orderId", authenticateUser, validateOrderLookup, getOrderController)

export default router;