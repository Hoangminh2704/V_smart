import Header from "../../Component/Header/Header";
import Direction from "../../Component/Direction/Direction";
import Footer from "../../Component/Footer/Footer";
import WishlistComponent from "../../Component/WishlistPage/WishlistPage";

function Wishlist() {
  return (
    <>
      <Header />
      <Direction directions="Danh sách yêu thích" />
      <WishlistComponent />
      <Footer />
    </>
  );
}

export default Wishlist;
