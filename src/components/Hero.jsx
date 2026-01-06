import React from 'react';

const Hero = () => {
    return (
        <section id="hero">
            <div className="container pt-4">
                <div className="row justify-content-center mb-3">
                    <div className="col-lg-10">
                        <div id="travelFundCarousel" className="carousel slide" data-bs-ride="carousel">
                            <div className="carousel-indicators">
                                <button type="button" data-bs-target="#travelFundCarousel" data-bs-slide-to="0"
                                    className="active" aria-current="true"></button>
                                <button type="button" data-bs-target="#travelFundCarousel" data-bs-slide-to="1"></button>
                                <button type="button" data-bs-target="#travelFundCarousel" data-bs-slide-to="2"></button>
                            </div>
                            <div className="carousel-inner">
                                {/* Slide 1 */}
                                <div className="carousel-item active">
                                    <img src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200"
                                        className="d-block w-100" alt="Team planning travel budget" />
                                    <div className="carousel-caption d-none d-md-block">
                                        <h5>Smart Group Travel</h5>
                                        <p>
                                            Plan, track and split every expense fairly with a clean AI-inspired interface.
                                        </p>
                                    </div>
                                </div>
                                {/* Slide 2 */}
                                <div className="carousel-item">
                                    <img src="https://images.pexels.com/photos/208745/pexels-photo-208745.jpeg?auto=compress&cs=tinysrgb&w=1200"
                                        className="d-block w-100" alt="Travel with friends" />
                                    <div className="carousel-caption d-none d-md-block">
                                        <h5>Real-Time Expense Sharing</h5>
                                        <p>
                                            Add expenses on the go and instantly see who owes what in your group.
                                        </p>
                                    </div>
                                </div>
                                {/* Slide 3 */}
                                <div className="carousel-item">
                                    <img src="https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=1200"
                                        className="d-block w-100" alt="Digital dashboard" />
                                    <div className="carousel-caption d-none d-md-block">
                                        <h5>Digital Travel Dashboard</h5>
                                        <p>
                                            Clean stats, per person breakdown and a settlement summary in one place.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <button className="carousel-control-prev" type="button" data-bs-target="#travelFundCarousel"
                                data-bs-slide="prev">
                                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                                <span className="visually-hidden">Previous</span>
                            </button>
                            <button className="carousel-control-next" type="button" data-bs-target="#travelFundCarousel"
                                data-bs-slide="next">
                                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                                <span className="visually-hidden">Next</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
