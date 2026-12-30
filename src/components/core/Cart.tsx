"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useSelector, useDispatch } from "react-redux";
import "@/app/globals.css";
import { Menu, ProductVariant } from "@/types/model";
import { formatRiel } from "@/lib/currency";
import { addToCart } from "@/lib/cart/cartSlice";
import { RootState } from "@/lib/store";
import { useParams } from "next/navigation";
import numeral from "numeral";
import { useTranslation } from "@/lib/i18n";
import FoodItemModal from "./FoodItemModal"; // Sok Thean popup Cofmponent

type PropType = {
  cartItem: Menu;
  isOrderPage?: boolean;
  cur?: any
};


function Cart({ cartItem, isOrderPage, cur }: PropType) {
  //AKK Translation
  const { locale } = useTranslation();
  const { id, name, second_name, imagePath, price, promo_price, code, type, subcategory, brand } = cartItem; //Sok Thean Subcategory

  const displayName = (locale === 'en' && second_name) ? second_name : name;
  //End AKK Translation
  const real_price = numeral(promo_price).format("0.[00]");
  const actual_price = numeral(price).format("0.[00]");

  const dispatch = useDispatch();

  // Select only this item's quantity so other cards don't re-render when cart changes
  const currentQuantity = useSelector((state: RootState) =>
    state.cart.items.reduce((sum, item) => (item.id === id ? sum + item.quantity : sum), 0)
  );
  const [eachItemOrderNumber, setOrderItem] = useState(currentQuantity);

  const [isModalOpen, setIsModalOpen] = useState(false); // Sok Thean popup Component

  // Base URL for image
  const imgUrl = `http://localhost:8080/911_trpanglomhel/assets/uploads/`;

  // Handle adding item to cart
  const handleOrder = (comment?: string, selectedVariant?: ProductVariant | null) => { //Sok Thean Add comment
    setOrderItem((prev) => prev + 1); // Increment local quantity state
    const itemPrice =
      selectedVariant && selectedVariant.price !== undefined && Number(selectedVariant.price) > 0
        ? Number(selectedVariant.price)
        : price;
    const itemPromoPrice =
      selectedVariant && selectedVariant.price !== undefined && Number(selectedVariant.price) > 0
        ? Number(selectedVariant.promo_price || 0)
        : promo_price;
    const cartData = {
      id,
      name,
      second_name, //AKK Translation
      imagePath,
      price: itemPrice,
      quantity: eachItemOrderNumber + 1,
      promo_price: itemPromoPrice,
      code,
      type,
      //Sok Thean Subcategory
      subcategory,
      brand,
      comment: comment || null, //Sok Thean Add comment
    };

    dispatch(addToCart(cartData)); // Dispatch action to add item to Redux store
  };

  // Reset local quantity state when currentQuantity changes
  useEffect(() => {
    setOrderItem(currentQuantity);
  }, [currentQuantity]);

  return (
    <>
      <div className="card w-[49%]">
        <div className="w-full rounded-xl overflow-hidden  relative">
          <button onClick={() => isOrderPage && setIsModalOpen(true)} className="w-full h-full "> {/* Sok Thean popup Component */}
            <img
              className="object-cover w-full h-[200px]"
              src={`${imgUrl}${cartItem.imagePath}`}
              alt={cartItem.name}
              width={250}
              height={250}
              loading="lazy"
              decoding="async"
            />
          </button>
          {/* Button to add item to basket (visible only if isOrderPage is true) */}
          {isOrderPage && (
            <button
              // Sok Thean popup Component
              className={`absolute bottom-2 right-2 flex justify-center items-center w-[40px] h-[40px] rounded-full z-20 border-2 border-white shadow-lg transition-all active:scale-90 ${eachItemOrderNumber > 0 ? "bg-orange text-black" : "bg-white text-orange"
                }`}
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
            // End popup Component
            >
              {eachItemOrderNumber > 0 ? eachItemOrderNumber : "+"}
            </button>
          )}
        </div>
        <div className="card-body px-1 py-1 flex justify-between items-start gap-y-0" onClick={() => isOrderPage && setIsModalOpen(true)}> {/* Sok Thean popup Component */}
          <h2 className="card-title text-[16px] font-battambong font-extralight leading-tight text-black">
            {displayName}
          </h2>
          <div className="flex flex-col items-end">
            <span className="text-[15px] text-orange-600 font-bold whitespace-nowrap">
              {formatRiel(promo_price ? promo_price : price, cur)}
            </span>
            {promo_price ? (
              <span className="text-[13px] text-gray-500 line-through">
                {formatRiel(price, cur)}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {/* Sok Thean popup Component */}
      {isModalOpen && (
        <FoodItemModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          cartItem={cartItem}
          cur={cur}
          onAdd={(comment, selectedVariant) => handleOrder(comment, selectedVariant)} //Sok Thean Add comment
          imgUrl={imgUrl}
        />
      )}
      {/* End popup Component */}
    </>
  );
}

export default React.memo(Cart);
