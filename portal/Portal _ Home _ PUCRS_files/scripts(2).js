jQuery(document).ready(() => {
    const images1 = jQuery('.m-intro__image img')

    let indexCurrent1 = 0;

    let max1 = images1.length;

    function slide1() {
        if(images1.length > 0){
            images1[indexCurrent1].classList.remove("selected")
            indexCurrent1++
            if(indexCurrent1 >= max1)
                indexCurrent1 = 0
            images1[indexCurrent1].classList.add("selected")
        }
    }

    function start() {
        setInterval(() => {
            slide1()
        }, 3500)
    }
    window.addEventListener("load", start)

})