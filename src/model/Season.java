
    package model;

    public class Season {

        private SeasonType seasonType;
        private int year;
        private String startMonth;
        private String endMonth;

        // Constructor
        public Season(SeasonType seasonType, int year,
                    String startMonth, String endMonth) {

            this.seasonType = seasonType;
            this.year = year;
            this.startMonth = startMonth;
            this.endMonth = endMonth;
        }

        // Get season type
        public SeasonType getSeasonType() {

            return seasonType;
        }

        // Get season year
        public int getYear() {

            return year;
        }

        // Get season duration
        public String getDuration() {

            return startMonth + " to " + endMonth;
        }

        // Display season details
        public void displaySeasonDetails() {

            System.out.println("Season: " + seasonType);
            System.out.println("Year: " + year);
            System.out.println("Duration: " + getDuration());
        }

        // Get season start month
        public String getStartMonth() {
            return startMonth;
        }

        // Get season end month
        public String getEndMonth() {
            return endMonth;
        }
    }
