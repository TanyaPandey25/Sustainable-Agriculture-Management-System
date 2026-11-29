
package model;

public interface ResourceTrackable {

    void recordIrrigation(double waterAmount)
            throws InvalidResourceException;

    void recordFertilizer(double fertilizerAmount)
            throws InvalidResourceException;

    void displayResourceReport();

    double getWaterUsagePercentage();

    double getFertilizerUsagePercentage();
}
