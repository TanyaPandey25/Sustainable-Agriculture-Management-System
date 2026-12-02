
package model;
// Interface for tracking resource usage in agricultural resources
public interface ResourceTrackable {

    void recordIrrigation(double waterAmount)
            throws InvalidResourceException;

    void recordFertilizer(double fertilizerAmount)
            throws InvalidResourceException;

    void displayResourceReport();

    double getWaterUsagePercentage();

    double getFertilizerUsagePercentage();
}
