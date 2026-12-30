// AKK Night Food Cart
"use client";
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import "@/app/globals.css";
import { Menu, ProductVariant } from "@/types/model";
import { formatRiel } from "@/lib/currency";
import { addToCart } from "@/lib/cart/cartSlice";
import { RootState } from "@/lib/store";
import { useParams } from "next/navigation";
import numeral from "numeral";
import { useTranslation } from "@/lib/i18n"; //AKK Translation
import FoodItemModal from "./FoodItemModal";

type PropType = {
  cartItem: Menu;
  isOrderPage?: boolean;
  cur?: any;
};

function NightFoodCart({ cartItem, isOrderPage, cur }: PropType) {
  //AKK Translation
  const { locale } = useTranslation();
  const { id, name, second_name, imagePath, price, promo_price, code, type, subcategory, brand } = cartItem;

  const displayName = (locale === 'en' && second_name) ? second_name : name;
  //End AKK Translation
  const real_price = numeral(promo_price).format("0.[00]");
  const actual_price = numeral(price).format("0.[00]");

  const dispatch = useDispatch();

  const currentQuantity = useSelector((state: RootState) =>
    state.cart.items.reduce((sum, item) => (item.id === id ? sum + item.quantity : sum), 0)
  );
  const [eachItemOrderNumber, setOrderItem] = useState(currentQuantity);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const imgUrl = `http://localhost:8080/911_trpanglomhel/assets/uploads/`;

  const handleOrder = (comment?: string, selectedVariant?: ProductVariant | null) => {
    setOrderItem((prev) => prev + 1);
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
      subcategory,
      brand,
      comment: comment || null,
    };
    dispatch(addToCart(cartData));
  };

  useEffect(() => {
    setOrderItem(currentQuantity);
  }, [currentQuantity]);

  return (
    <>
      <div
        className="w-full py-1 cursor-pointer flex justify-between items-start gap-2"
        onClick={() => isOrderPage && setIsModalOpen(true)}
      >
        <span className="font-battambong text-[20px] text-black">
          - {displayName} {/* AKK Translation */}
        </span>
        <div className="flex flex-col items-end">
          <span className="text-[17px] text-orange-600 whitespace-nowrap font-bold">
            {formatRiel(promo_price ? promo_price : price, cur)}
          </span>
          {promo_price ? (
            <span className="text-[15px] text-gray-400 line-through">
              {formatRiel(price, cur)}
            </span>
          ) : null}
        </div>
      </div>

      {isModalOpen && (
        <FoodItemModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          cartItem={cartItem}
          cur={cur}
          onAdd={(comment, selectedVariant) => handleOrder(comment, selectedVariant)}
          imgUrl={imgUrl}
        />
      )}
    </>
  );
}

export default React.memo(NightFoodCart);
