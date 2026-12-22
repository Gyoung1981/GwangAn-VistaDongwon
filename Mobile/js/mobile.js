$(function(){
	$(window).load(function(){
		const WT = $(window).scrollTop(),
			Wh = $(window).height(),
			Dh = $(document).height(),
			Fh = $(".footer").innerHeight();

		if (WT > Dh-Wh-Fh) {
			$(".m_fixed").removeClass('fixed');
		} else {
			$(".m_fixed").addClass('fixed');
		}
	 });

	 $(window).scroll(function(){
		const WT = $(window).scrollTop(),
			Wh = $(window).height(),
			Dh = $(document).height(),
			Fh = $(".footer").innerHeight();

		if (WT > Dh-Wh-Fh) {
			$(".m_fixed").removeClass('fixed');
		} else {
			$(".m_fixed").addClass('fixed');
		}
	});

	$('.route_menu li.rmenu').on('click', function(){
		if ($(this).hasClass('active') == true){
			$(this).removeClass('active');
			$(this).children('.rsub_menu').slideUp(400);
		} else {
			$(this).addClass('active');
			$(this).children('.rsub_menu').slideDown(400);
		}
	});
});